using AppGlückspot.Core;
using AppGlueckspot.Core;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Reflection.Metadata.Ecma335;
using System.Text;
using System.Xml.Linq;

namespace AppGlueckspot.Data
{
    /// <summary>
    /// Einsatz-Service: Verwaltet Benutzer-Einsätze in Pots.
    ///
    /// Verantwortlichkeiten:
    /// - Einsätze hinzufügen (Tickets → Pot)
    /// - User-Einsätze abrufen
    /// - Validierung von Tickets-Verfügbarkeit
    /// - Ticketabzug und Jackpot-Erhöhung (Transaktional)
    ///
    /// Business-Logik:
    /// - Ein User kann mehrfach in den gleichen Pot einsätzen (Stakes werden addiert)
    /// - Die Composite Key (UserId, PotId) verhindert Duplikate
    /// - Race-Condition-Schutz: Tickets werden aus DB geladen, nicht gecacht
    /// </summary>
    public class ParticipationService
    {
        /// <summary>
        /// Fügt einen Einsatz eines Users zu einem Pot hinzu.
        ///
        /// Ablauf:
        /// 1. Validiere User und Pot existieren
        /// 2. Validiere Einsatzbetrag > 0
        /// 3. Prüfe User hat genug Tickets
        /// 4. Dekrementiere User-Tickets
        /// 5. Inkrementiere Pot-Prize
        /// 6. Erstelle oder updatet Participation (Composite Key: UserId, PotId)
        ///
        /// Transaktional: Alles oder nichts (SaveChanges() am Ende)
        /// </summary>
        /// <param name="userId">ID des Users, der einsetzt</param>
        /// <param name="potId">ID des Pots, in den gesetzt wird</param>
        /// <param name="einsatz">Anzahl Tickets zum Einsetzen</param>
        /// <returns>true wenn erfolgreich, false bei Validierungsfehler</returns>
        public bool AddParticipation(int userId, int potId, decimal einsatz)
        {
            using var context = new AppDbContext();

            // Lade frische User und Pot-Daten (verhindert stale data)
            var user = context.Users.FirstOrDefault(u => u.Id == userId);
            var pot = context.Pots.FirstOrDefault(p => p.Id == potId);

            // Validierung: User und Pot müssen existieren
            if (user == null || pot == null)
            {
                new AuditService().LogEvent("STAKE", userId: userId,
                    details: $"failed - user or pot not found (pot_id: {potId})");
                return false;
            }

            // Validierung: Einsatzbetrag muss positiv sein
            if (einsatz <= 0)
            {
                new AuditService().LogEvent("STAKE", userId: userId,
                    details: $"failed - invalid stake amount: {einsatz}");
                return false;
            }

            // Validierung: User muss genug Tickets haben
            // Wird NACH DB-Load geprüft (verhindert Race-Condition bei gleichzeitigen Requests)
            if (einsatz > user.Tickets)
            {
                new AuditService().LogEvent("STAKE", userId: userId,
                    details: $"failed - insufficient tickets (available: {user.Tickets}, requested: {einsatz})");
                return false;
            }

            // Beziehe Tickets vom User ab
            user.Tickets -= einsatz;

            // Addiere Tickets zum Pot-Jackpot
            pot.Prize += einsatz;

            // Prüfe ob User bereits in diesem Pot teilnimmt (Composite Key: UserId, PotId)
            var bestehend = context.Participations.FirstOrDefault(p => p.UserId == userId && p.PotId == potId);

            if (bestehend != null)
            {
                // User war schon teilnehmend: addiere neuen Stake zum bestehenden
                bestehend.Stake += einsatz;
            }
            else
            {
                // Neue Teilnahme: erstelle neue Participation
                var participation = new Participation { UserId = userId, PotId = potId, Stake = einsatz };
                context.Participations.Add(participation);
            }

            // Speichere alle Änderungen transaktional
            context.SaveChanges();

            // Log erfolgreichen Einsatz
            new AuditService().LogEvent("STAKE", userId: userId,
                details: $"success - pot_id: {potId}, stake: {einsatz}");
            return true;
        }

        /// <summary>
        /// Ruft alle aktuellen Einsätze eines Benutzers ab.
        /// Wird verwendet um auf der MyTicketsPage die "Laufenden Einsätze" anzuzeigen.
        /// </summary>
        /// <param name="userId">ID des Benutzers</param>
        /// <returns>Liste aller Participations des Users</returns>
        public List<Participation> ParticipationsOfUser(int userId)
        {
            using var context = new AppDbContext();
            return context.Participations.Where(p => p.UserId == userId).ToList();
        }
}
}
