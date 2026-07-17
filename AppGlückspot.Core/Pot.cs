using System;

namespace AppGlueckspot.Core
{
    /// <summary>
    /// Lotterie-Pot: Repräsentiert einen Jackpot mit Ziehungsfrequenz und Payout-Zeit.
    /// Es gibt 4 Standard-Pots: Täglich, Wöchentlich, Monatlich, Jährlich.
    /// </summary>
    public class Pot
    {
        /// <summary>Eindeutige Pot-ID (Primary Key)</summary>
        public int Id { get; set; }

        /// <summary>Name des Pots (z.B. "Daily Pot", "Weekly Pot")</summary>
        public string Name { get; set; }

        /// <summary>Aktuelle Jackpot-Summe in Euro (Summe aller geplatzten Einsätze)</summary>
        public decimal Prize { get; set; }

        /// <summary>Zeitpunkt der nächsten Ziehung (berechnet automatisch)</summary>
        public DateTime Payout { get; set; }

        /// <summary>Ziehungsfrequenz (Tag, Woche, Monat, Jahr)</summary>
        public Runtime Runtime { get; set; }
    }
}
