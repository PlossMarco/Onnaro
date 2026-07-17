using AppGlueckspot.Core;
using System;
using System.Collections.Generic;
using System.Text;

namespace AppGlückspot.Core
{
    /// <summary>
    /// Ticket-Regeln: Definiert, wie User zu Tickets kommen.
    ///
    /// Momentan: +1 Ticket pro angeschauter Werbung (Ad Watch).
    /// Könnte erweitert werden um: Bonus-Tickets, zeitliche Limits, usw.
    /// </summary>
    public class TicketRegeln
    {
        /// <summary>
        /// Gewährt ein zusätzliches Ticket für Werbekonsum.
        /// Wird aufgerufen, wenn User auf "Watch Ads & Earn Tickets" klickt.
        /// </summary>
        /// <param name="user">Der User, dem ein Ticket gewährt wird</param>
        public void AdWatch(User user)
        {
            user.Tickets++;
        }
    }
}
