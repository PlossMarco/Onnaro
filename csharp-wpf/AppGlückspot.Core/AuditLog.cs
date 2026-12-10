using System;
using System.ComponentModel.DataAnnotations;

namespace AppGlueckspot.Core
{
    /// <summary>
    /// Audit-Log Entity: Protokolliert wichtige geschäftliche Ereignisse.
    ///
    /// Verwendete Events:
    /// - LOGIN: Benutzer-Login (erfolgreich oder fehlgeschlagen)
    /// - REGISTER: Neue Benutzer-Registrierung
    /// - DRAW: Lotterie-Ziehung durchgeführt
    /// - STAKE: Einsatz platziert
    /// - PASSWORD_CHANGE: Passwort geändert
    /// - PASSWORD_RESET: Passwort-Reset durchgeführt
    /// </summary>
    public class AuditLog
    {
        /// <summary>Eindeutige Log-ID</summary>
        public int Id { get; set; }

        /// <summary>Art des Events (LOGIN, DRAW, STAKE, etc.)</summary>
        [Required]
        [StringLength(50)]
        public string EventType { get; set; }

        /// <summary>Optional: ID des betroffenen Users</summary>
        public int? UserId { get; set; }

        /// <summary>Optional: Zusätzliche Details zum Event (JSON format empfohlen)</summary>
        public string Details { get; set; }

        /// <summary>Zeitstempel des Events</summary>
        public DateTime Timestamp { get; set; } = DateTime.Now;

        /// <summary>IP-Adresse oder Quelle des Events (optional für zukünftige Erweiterung)</summary>
        public string Source { get; set; }
    }
}
