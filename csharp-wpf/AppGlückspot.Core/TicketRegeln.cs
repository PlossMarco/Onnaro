using AppGlueckspot.Core;
using System;
using System.Collections.Generic;
using System.Text;

namespace AppGlückspot.Core
{
    /// <summary>
    /// Ticket-Regeln: Definiert, wie User zu Tickets kommen.
    ///
    /// Features:
    /// - Exponentielles Video-Stacking (1, 2, 4, 8, 16 Tickets pro Video)
    /// - Daily Reset: Stacking-Zähler resettet jeden Tag bei 0
    /// - Ermutigt User, mehrere Videos pro Tag zu schauen
    /// </summary>
    public class TicketRegeln
    {
        /// <summary>
        /// Gewährt Tickets für Werbekonsum mit exponentiellem Stacking.
        ///
        /// Mechanik:
        /// - Video 1 am Tag: 1 Ticket (2^0)
        /// - Video 2 am Tag: 2 Tickets (2^1)
        /// - Video 3 am Tag: 4 Tickets (2^2)
        /// - Video 4 am Tag: 8 Tickets (2^3)
        /// - Video 5 am Tag: 16 Tickets (2^4)
        /// - Video 6 (nächster Tag): Zähler resettet zu 1 Ticket
        ///
        /// Wird aufgerufen, wenn User auf "Watch Ads & Earn Tickets" klickt.
        /// </summary>
        /// <param name="user">Der User, dem Tickets gewährt werden</param>
        public void AdWatch(User user)
        {
            // Überprüfe ob neuer Tag (LastVideoWatchDate ist null oder auf anderem Datum)
            bool isDifferentDay = user.LastVideoWatchDate?.Date != DateTime.Today;

            if (isDifferentDay)
            {
                // Neuer Tag - resettige Zähler
                user.VideoStreakCount = 0;
            }

            // Incrementiere Zähler (1-5)
            user.VideoStreakCount++;

            // Berechne exponentielles Ticket-Reward: 2^(VideoStreakCount-1)
            // 1→1, 2→2, 3→4, 4→8, 5→16
            decimal ticketsToAward = (decimal)Math.Pow(2, user.VideoStreakCount - 1);
            user.Tickets += ticketsToAward;

            // Wenn Zähler > 5, resettige auf 0 (für nächsten Tag)
            if (user.VideoStreakCount > 5)
            {
                user.VideoStreakCount = 0;
            }

            // Update LastVideoWatchDate
            user.LastVideoWatchDate = DateTime.Today;
        }
    }
}
