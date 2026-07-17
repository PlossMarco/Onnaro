using AppGlueckspot.Core;
using System;
using System.Collections.Generic;
using System.Reflection.Metadata.Ecma335;
using System.Text;

namespace AppGlückspot.Core
{
    /// <summary>
    /// Einsatz-Regeln: Definiert die Logik für das Platzieren von Einsätzen.
    ///
    /// ⚠️ WARNUNG: Diese Klasse ist redundant zu ParticipationService.AddParticipation()
    /// und wird momentan nicht verwendet. Markiert für Löschung.
    /// TODO: Entfernen Sie diese Klasse und verwenden Sie nur ParticipationService.
    /// </summary>
    public class StakeRegeln
    {
        /// <summary>
        /// Platziert einen Einsatz für einen User in einem Pot.
        /// Deaktiviert in der neuesten Version - verwenden Sie stattdessen ParticipationService.AddParticipation()
        /// </summary>
        /// <param name="user">Der User, der einsetzt</param>
        /// <param name="pot">Der Pot, in den gesetzt wird</param>
        /// <param name="tickets">Anzahl der Tickets zum Einsetzen</param>
        /// <returns>true wenn erfolgreich, false wenn nicht genug Tickets</returns>
        public bool AddStake(User user, Pot pot, decimal tickets)
        {
            // Prüfe ob User genug Tickets hat
            if (tickets <= user.Tickets)
            {
                pot.Prize += tickets;
                user.Tickets -= tickets;
                return true;
            }
            return false;
        }
    }
}
