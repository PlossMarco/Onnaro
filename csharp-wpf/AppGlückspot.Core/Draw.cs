using System;

namespace AppGlueckspot.Core
{
    /// <summary>
    /// Ziehungs-Ergebnis: Speichert das Ergebnis einer durchgeführten Lotterie-Ziehung.
    /// Ein Draw wird erstellt, wenn eine Ziehungszeit abgelaufen ist und ein Gewinner gezogen wurde.
    /// </summary>
    public class Draw
    {
        /// <summary>Eindeutige Ziehungs-ID (Primary Key)</summary>
        public int DrawId { get; set; }

        /// <summary>Auszahlungsbetrag (Jackpot zum Zeitpunkt der Ziehung in Euro)</summary>
        public decimal Payout { get; set; }

        /// <summary>ID des Gewinners (Foreign Key zu User)</summary>
        public int UserId { get; set; }

        /// <summary>Navigation-Property: Referenz zum Gewinner-User</summary>
        public User User { get; set; }

        /// <summary>ID des Pots, aus dem gezogen wurde (Foreign Key zu Pot)</summary>
        public int PotId { get; set; }

        /// <summary>Navigation-Property: Referenz zum Pot</summary>
        public Pot Pot { get; set; }

        /// <summary>Zeitstempel der Ziehung</summary>
        public DateTime Drawing { get; set; }
    }
}
