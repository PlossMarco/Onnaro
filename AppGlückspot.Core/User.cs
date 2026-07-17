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
        public decimal Tickets { get; set; }

        /// <summary>Eindeutiger Benutzername für Login</summary>
        public string Name { get; set; }

        /// <summary>E-Mail-Adresse (eindeutig, für Registrierung und Password-Reset)</summary>
        public string Email { get; set; }

        /// <summary>BCrypt-gehashtes Passwort (niemals im Klartext speichern)</summary>
        public string Password { get; set; }

        /// <summary>Aktiv-Flag für Soft-Delete (nur aktive User werden abgerufen)</summary>
        public bool Active { get; set; } = true;

        /// <summary>Einmalig-Code für Passwort-Reset (gehashed mit BCrypt, 32 Zeichen)</summary>
        public string? ResetCode { get; set; }

        /// <summary>Ablaufzeit für Reset-Code (1 Stunde nach Generierung)</summary>
        public DateTime? ResetCodeExpiry { get; set; }
    }
}
