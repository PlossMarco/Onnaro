using AppGlueckspot.Core;
using System;
using System.Collections.Generic;
using System.Linq;

namespace AppGlueckspot.Data
{
    /// <summary>
    /// Audit-Service: Loggt geschäftlich relevante Events in die Datenbank.
    ///
    /// Events die geloggt werden:
    /// - LOGIN: Erfolgreicher oder fehlgeschlagener Login
    /// - REGISTER: Neue Benutzer-Registrierung
    /// - DRAW: Lotterie-Ziehung (Gewinner, Jackpot)
    /// - STAKE: Einsatz platziert (User, Pot, Betrag)
    /// - PASSWORD_CHANGE: Passwortänderung
    /// - PASSWORD_RESET: Passwort-Reset durchgeführt
    ///
    /// Verwendung:
    /// var auditService = new AuditService();
    /// auditService.LogEvent("LOGIN", userId, "success");
    /// </summary>
    public class AuditService
    {
        /// <summary>
        /// Loggt ein geschäftliches Event.
        /// </summary>
        /// <param name="eventType">Art des Events (LOGIN, DRAW, STAKE, etc.)</param>
        /// <param name="userId">Optional: ID des betroffenen Users</param>
        /// <param name="details">Optional: Details zum Event</param>
        public void LogEvent(string eventType, int? userId = null, string details = null)
        {
            try
            {
                using var context = new AppDbContext();
                var log = new AuditLog
                {
                    EventType = eventType,
                    UserId = userId,
                    Details = details,
                    Timestamp = DateTime.Now,
                    Source = "APP" // Könnte erweitert werden um IP etc.
                };

                context.AuditLogs.Add(log);
                context.SaveChanges();
            }
            catch
            {
                // Logging-Fehler sollten nicht die App-Logik unterbrechen
                // Optional: Exception-Handling erweitern
            }
        }

        /// <summary>
        /// Ruft die letzten N Events ab (für Admin-Dashboard).
        /// </summary>
        /// <param name="count">Anzahl der Events</param>
        /// <returns>Die letzten Events, neueste zuerst</returns>
        public List<AuditLog> GetLastEvents(int count = 50)
        {
            using var context = new AppDbContext();
            return context.AuditLogs.OrderByDescending(l => l.Timestamp).Take(count).ToList();
        }

        /// <summary>
        /// Ruft alle Events für einen bestimmten User ab.
        /// </summary>
        /// <param name="userId">ID des Users</param>
        /// <returns>Alle Audit-Events dieses Users</returns>
        public List<AuditLog> GetUserEvents(int userId)
        {
            using var context = new AppDbContext();
            return context.AuditLogs
                .Where(l => l.UserId == userId)
                .OrderByDescending(l => l.Timestamp)
                .ToList();
        }

        /// <summary>
        /// Ruft alle Events eines bestimmten Typs ab.
        /// </summary>
        /// <param name="eventType">Der Event-Typ (z.B. "DRAW")</param>
        /// <returns>Alle Events dieses Typs</returns>
        public List<AuditLog> GetEventsByType(string eventType)
        {
            using var context = new AppDbContext();
            return context.AuditLogs
                .Where(l => l.EventType == eventType)
                .OrderByDescending(l => l.Timestamp)
                .ToList();
        }
    }
}
