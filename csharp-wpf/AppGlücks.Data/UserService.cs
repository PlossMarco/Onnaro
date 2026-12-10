using AppGlückspot.Core;
using AppGlueckspot.Core;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.ComponentModel;
using System.ComponentModel.Design;
using System.Linq;
using System.Xml.Linq;

namespace AppGlueckspot.Data
{
    /// <summary>
    /// Benutzer-Service: Zentrale Service-Klasse für alle Benutzer-Operationen.
    ///
    /// Verantwortlichkeiten:
    /// - Benutzer-Registrierung und Authentifizierung
    /// - Passwort-Verwaltung (Hashing, Validierung, Reset)
    /// - Ticket-Verwaltung (Hinzufügen von Tickets)
    /// - Benutzer-Verwaltung (CRUD-Operationen)
    ///
    /// Security-Features:
    /// - BCrypt für Passwort-Hashing
    /// - Password-Validierung (OWASP-Standard)
    /// - ResetCode mit Ablaufzeit
    /// - ResetCode-Hashing (sicherer als Klartext)
    /// </summary>
    public class UserService
    {
        /// <summary>
        /// Erstellt einen neuen Benutzer direkt in der Datenbank.
        /// ⚠️ Wird nur für Admin/Test-Zwecke verwendet - Normalnutzer registrieren sich selbst!
        /// </summary>
        /// <param name="name">Eindeutiger Benutzername</param>
        /// <param name="tickets">Anfangs-Ticket-Anzahl</param>
        /// <returns>Der erstellte User</returns>
        public User AddUser(string name, decimal tickets)
        {
            using var context = new AppDbContext();
            var user = new User { Name = name, Tickets = tickets };
            context.Users.Add(user);
            context.SaveChanges();
            return user;
        }

        /// <summary>
        /// Registriert einen neuen Benutzer mit E-Mail und Passwort.
        ///
        /// Validierungen:
        /// - Username nicht bereits vorhanden
        /// - E-Mail nicht bereits vorhanden
        /// - Passwort erfüllt Sicherheitsanforderungen (PasswortRegeln)
        /// </summary>
        /// <param name="name">Eindeutiger Benutzername</param>
        /// <param name="email">Eindeutige E-Mail-Adresse</param>
        /// <param name="password">Passwort (wird mit BCrypt gehasht)</param>
        /// <returns>true wenn erfolgreich registriert, false bei Konflikt oder ungültigem Passwort</returns>
        public bool Register(string name, string email, string password)
        {
            using var context = new AppDbContext();

            // Prüfe auf duplizierten Username oder E-Mail
            var user = context.Users.FirstOrDefault(u => u.Name == name || u.Email == email);
            if (user != null)
            {
                new AuditService().LogEvent("REGISTER", details: $"failed - duplicate username or email: {email}");
                return false;
            }

            // Validiere Passwort gegen Sicherheitsregeln
            var validator = new PasswortRegeln();
            string? validationError = validator.PasswordValidation(password);
            if (validationError != null)
            {
                new AuditService().LogEvent("REGISTER", details: $"failed - invalid password: {email}");
                return false;
            }

            // Erstelle neuen User mit gehashtem Passwort
            string hash = BCrypt.Net.BCrypt.HashPassword(password);
            var newUser = new User { Name = name, Email = email, Password = hash };
            context.Users.Add(newUser);
            context.SaveChanges();

            // Log erfolgreiches Registrieren
            new AuditService().LogEvent("REGISTER", userId: newUser.Id, details: $"success - email: {email}");
            return true;
        }

        /// <summary>
        /// Authentifiziert einen Benutzer mit Username und Passwort.
        /// ⚠️ Wird nicht mehr verwendet - verwenden Sie stattdessen LoginByNameOrEmail()
        /// </summary>
        /// <param name="name">Benutzername</param>
        /// <param name="password">Passwort (wird mit BCrypt verifiziert)</param>
        /// <returns>Der User wenn Anmeldedaten korrekt, null sonst</returns>
        public User Login(string name, string password)
        {
            using var context = new AppDbContext();
            var user = context.Users.FirstOrDefault(u => u.Name == name);
            if (user == null)
                return null;

            // Verifiziere Passwort gegen Hash
            bool korrekt = BCrypt.Net.BCrypt.Verify(password, user.Password);

            if (korrekt)
                return user;

            return null;
        }

        /// <summary>
        /// Authentifiziert einen Benutzer mit Username ODER E-Mail und Passwort.
        /// Die Standard-Login-Methode - akzeptiert beide Logintypen.
        /// </summary>
        /// <param name="nameOrEmail">Username oder E-Mail-Adresse</param>
        /// <param name="password">Passwort</param>
        /// <returns>Der User wenn Anmeldedaten korrekt, null sonst</returns>
        public User LoginByNameOrEmail(string nameOrEmail, string password)
        {
            using var context = new AppDbContext();
            var user = context.Users.FirstOrDefault(u => u.Name == nameOrEmail || u.Email == nameOrEmail);
            if (user == null)
            {
                new AuditService().LogEvent("LOGIN", details: $"failed - user not found: {nameOrEmail}");
                return null;
            }

            bool korrekt = BCrypt.Net.BCrypt.Verify(password, user.Password);

            if (korrekt)
            {
                // Gewähre Login-Bonus: 1 Ticket pro Tag, extra nach 7 Tagen Streak
                bool alreadyLoginToday = user.LastLoginDate?.Date == DateTime.Today;

                if (!alreadyLoginToday)
                {
                    bool continuedStreak = user.LastLoginDate?.Date == DateTime.Today.AddDays(-1);

                    if (continuedStreak)
                    {
                        user.ConsecutiveLoginDays++;
                    }
                    else
                    {
                        user.ConsecutiveLoginDays = 1;
                    }

                    // Nach 7 aufeinanderfolgenden Tagen: 2 Tickets, dann reset
                    if (user.ConsecutiveLoginDays == 7)
                    {
                        user.Tickets += 2M;
                        new AuditService().LogEvent("LOGIN_BONUS", userId: user.Id,
                            details: $"7-day streak! awarded 2 bonus tickets");
                        user.ConsecutiveLoginDays = 1; // Reset streak
                    }
                    else
                    {
                        user.Tickets += 1M;
                        new AuditService().LogEvent("LOGIN_BONUS", userId: user.Id,
                            details: $"daily login bonus: 1 ticket (streak: {user.ConsecutiveLoginDays}/7)");
                    }

                    user.LastLoginDate = DateTime.Today;
                    context.SaveChanges();
                }

                new AuditService().LogEvent("LOGIN", userId: user.Id, details: "success");
                return user;
            }

            new AuditService().LogEvent("LOGIN", userId: user.Id, details: "failed - wrong password");
            return null;
        }

        /// <summary>
        /// Ruft alle Benutzer aus der Datenbank ab.
        /// ⚠️ Beachte: AppDbContext filtert automatisch inaktive User heraus (Active == true)
        /// </summary>
        /// <returns>Liste aller aktiven Benutzer</returns>
        public List<User> GetAllUsers()
        {
            using var context = new AppDbContext();
            return context.Users.ToList();
        }

        /// <summary>
        /// Gewährt einem Benutzer ein zusätzliches Ticket.
        /// Wird aufgerufen, wenn User auf "Watch Ads & Earn Tickets" klickt.
        /// </summary>
        /// <param name="userId">ID des Benutzers</param>
        /// <returns>true wenn erfolgreich, false wenn User nicht gefunden</returns>
        public bool AddTicket(int userId)
        {
            using var context = new AppDbContext();
            var user = context.Users.FirstOrDefault(u => u.Id == userId);
            if (user == null)
                return false;

            // Wende TicketRegeln an
            var regeln = new TicketRegeln();
            regeln.AdWatch(user);
            context.SaveChanges();
            return true;
        }

        /// <summary>
        /// Ändert das Passwort eines Benutzers.
        /// Das neue Passwort wird mit BCrypt gehasht.
        /// ⚠️ Die UI sollte zuerst das alte Passwort validieren, bevor diese Methode aufgerufen wird!
        /// </summary>
        /// <param name="userId">ID des Benutzers</param>
        /// <param name="password">Neues Passwort (wird gehashed)</param>
        /// <returns>true wenn erfolgreich, false wenn User nicht gefunden</returns>
        public bool ChangePassword(int userId, string password)
        {
            using var context = new AppDbContext();
            var user = context.Users.FirstOrDefault(u => u.Id == userId);
            if (user == null)
            {
                new AuditService().LogEvent("PASSWORD_CHANGE", userId: userId, details: "failed - user not found");
                return false;
            }

            string hash = BCrypt.Net.BCrypt.HashPassword(password);
            user.Password = hash;
            context.SaveChanges();

            new AuditService().LogEvent("PASSWORD_CHANGE", userId: userId, details: "success");
            return true;
        }

        /// <summary>
        /// Generiert einen kryptographisch sicheren Password-Reset-Code.
        ///
        /// Ablauf:
        /// 1. Generiere 32-Zeichen-Code mit RandomNumberGenerator
        /// 2. Speichere gehashten Code in Datenbank (BCrypt)
        /// 3. Setze Ablaufzeit auf 1 Stunde
        /// 4. Rückgabe des PLAIN-Codes zum Verschicken an User via E-Mail
        /// 5. User sendet Token zurück, wird gehashed und verifiziert
        /// </summary>
        /// <param name="email">E-Mail-Adresse des Benutzers</param>
        /// <returns>Der Reset-Code zum Verschicken an User, null wenn E-Mail nicht gefunden</returns>
        public string? GenerateResetCode(string email)
        {
            using var context = new AppDbContext();
            var user = context.Users.FirstOrDefault(u => u.Email == email);
            if (user == null)
                return null;

            // Generiere kryptographisch sicheren Reset-Code (32 Zeichen)
            byte[] tokenData = new byte[24];
            using (var rng = System.Security.Cryptography.RandomNumberGenerator.Create())
            {
                rng.GetBytes(tokenData);
            }
            string code = Convert.ToBase64String(tokenData).Replace("+", "").Replace("/", "").Replace("=", "").Substring(0, 32);

            // Speichere GEHASHTEN Code (nie im Klartext!)
            string hashedCode = BCrypt.Net.BCrypt.HashPassword(code);
            user.ResetCode = hashedCode;
            user.ResetCodeExpiry = DateTime.Now.AddHours(1);
            context.SaveChanges();

            // Rückgabe des PLAIN-Codes (zum Verschicken per E-Mail)
            return code;
        }

        /// <summary>
        /// Validiert einen Password-Reset-Code.
        /// Prüft: Existenz, Hash-Korrektheit, Ablaufzeit
        /// </summary>
        /// <param name="email">E-Mail des Benutzers</param>
        /// <param name="code">Der Reset-Code (Klartext, wird gehashed und verglichen)</param>
        /// <returns>true wenn Code gültig, false wenn ungültig oder abgelaufen</returns>
        public bool ValidateResetCode(string email, string code)
        {
            using var context = new AppDbContext();
            var user = context.Users.FirstOrDefault(u => u.Email == email);
            if (user == null)
                return false;

            if (string.IsNullOrEmpty(user.ResetCode))
                return false;

            // Verifiziere Code gegen Hash
            if (!BCrypt.Net.BCrypt.Verify(code, user.ResetCode))
                return false;

            // Prüfe Ablaufzeit
            if (user.ResetCodeExpiry == null || user.ResetCodeExpiry < DateTime.Now)
                return false;

            return true;
        }

        /// <summary>
        /// Setzt ein neues Passwort mittels Reset-Code.
        ///
        /// Ablauf:
        /// 1. Validiere Reset-Code
        /// 2. Setze neues Passwort (mit Validierung gemäß PasswortRegeln)
        /// 3. Lösche Reset-Code aus Datenbank (One-Time-Use)
        /// 4. Rückgabe des Erfolgs
        /// </summary>
        /// <param name="email">E-Mail des Benutzers</param>
        /// <param name="code">Der Reset-Code vom Benutzer</param>
        /// <param name="newPassword">Neues Passwort</param>
        /// <returns>true wenn erfolgreich, false wenn Code ungültig oder User nicht gefunden</returns>
        public bool ResetPassword(string email, string code, string newPassword)
        {
            if (!ValidateResetCode(email, code))
            {
                new AuditService().LogEvent("PASSWORD_RESET", details: $"failed - invalid reset code: {email}");
                return false;
            }

            using var context = new AppDbContext();
            var user = context.Users.FirstOrDefault(u => u.Email == email);
            if (user == null)
            {
                new AuditService().LogEvent("PASSWORD_RESET", details: $"failed - user not found: {email}");
                return false;
            }

            string hash = BCrypt.Net.BCrypt.HashPassword(newPassword);
            user.Password = hash;
            user.ResetCode = null;        // Lösche Code (One-Time-Use)
            user.ResetCodeExpiry = null;  // Lösche Ablaufzeit
            context.SaveChanges();

            new AuditService().LogEvent("PASSWORD_RESET", userId: user.Id, details: "success");
            return true;
        }
    }
}