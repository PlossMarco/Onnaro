using System.ComponentModel.DataAnnotations;

namespace AppGlueckspot.Core
{
    /// <summary>
    /// Benutzer-Entity: Repräsentiert einen App-Benutzer mit Authentifizierung und Tickets.
    /// </summary>
    public class User
    {
        /// <summary>Eindeutige Benutzer-ID (Primary Key)</summary>
        public int Id { get; set; }

        /// <summary>Verfügbare Tickets für Wetten und Einsätze</summary>
        [Range(0, double.MaxValue, ErrorMessage = "Tickets können nicht negativ sein")]
        public decimal Tickets { get; set; }

        /// <summary>Eindeutiger Benutzername für Login</summary>
        [Required(ErrorMessage = "Benutzername ist erforderlich")]
        [StringLength(50, MinimumLength = 3, ErrorMessage = "Benutzername muss 3-50 Zeichen lang sein")]
        public string Name { get; set; }

        /// <summary>E-Mail-Adresse (eindeutig, für Registrierung und Password-Reset)</summary>
        [Required(ErrorMessage = "E-Mail ist erforderlich")]
        [EmailAddress(ErrorMessage = "Ungültige E-Mail-Adresse")]
        [StringLength(255)]
        public string Email { get; set; }

        /// <summary>BCrypt-gehashtes Passwort (niemals im Klartext speichern)</summary>
        [Required(ErrorMessage = "Passwort ist erforderlich")]
        public string Password { get; set; }

        /// <summary>Aktiv-Flag für Soft-Delete (nur aktive User werden abgerufen)</summary>
        public bool Active { get; set; } = true;

        /// <summary>Einmalig-Code für Passwort-Reset (gehashed mit BCrypt, 32 Zeichen)</summary>
        [StringLength(100)]
        public string? ResetCode { get; set; }

        /// <summary>Ablaufzeit für Reset-Code (1 Stunde nach Generierung)</summary>
        public DateTime? ResetCodeExpiry { get; set; }

        /// <summary>Anzahl aufeinanderfolgender Login-Tage (für Login-Bonus)</summary>
        [Range(0, 365)]
        public int ConsecutiveLoginDays { get; set; } = 0;

        /// <summary>Letztes Login-Datum (um 7-Tage-Streak zu tracken)</summary>
        public DateTime? LastLoginDate { get; set; }

        /// <summary>Video-Stacking-Zähler (1-5, dann reset) für exponentielle Tickets</summary>
        [Range(0, 5)]
        public int VideoStreakCount { get; set; } = 0;

        /// <summary>Letztes Video-Watch-Datum (um Stacking-Zähler zu resetten wenn neuer Tag)</summary>
        public DateTime? LastVideoWatchDate { get; set; }
    }
}
