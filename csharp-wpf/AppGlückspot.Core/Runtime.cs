namespace AppGlueckspot.Core
{
    /// <summary>
    /// Ziehungsfrequenz: Bestimmt, wie oft eine Lotterie gezogen wird.
    /// Wird verwendet, um die nächste Ziehungszeit automatisch zu berechnen.
    /// </summary>
    public enum Runtime
    {
        /// <summary>Tägliche Ziehung (nächster Tag um 12:00 Uhr)</summary>
        Tag,

        /// <summary>Wöchentliche Ziehung (nächster Freitag um 12:00 Uhr)</summary>
        Woche,

        /// <summary>Monatliche Ziehung (letzter Tag des Monats um 12:00 Uhr)</summary>
        Monat,

        /// <summary>Jährliche Ziehung (1. Dezember um 12:00 Uhr)</summary>
        Jahr
    }
}