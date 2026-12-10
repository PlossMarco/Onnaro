namespace AppGlueckspot.Core
{
    /// <summary>
    /// Einsatz-Teilnahme: Junction-Entity, die einen Benutzer mit einem Pot verbindet.
    /// Speichert die Tickets, die ein User in einen Pot gesetzt hat.
    ///
    /// Composite Key: (UserId, PotId) - ein User kann max. 1x pro Pot teilnehmen,
    /// aber mehrfach Tickets hinzufügen (Stake wird addiert).
    /// </summary>
    public class Participation
    {
        /// <summary>Eingesetzte Tickets für diesen Pot (Gewichtung für Ziehung)</summary>
        public decimal Stake { get; set; }

        /// <summary>User-ID (Teil des Composite Primary Key, Foreign Key zu User)</summary>
        public int UserId { get; set; }

        /// <summary>Navigation-Property: Referenz zum teilnehmenden User</summary>
        public User User { get; set; }

        /// <summary>Pot-ID (Teil des Composite Primary Key, Foreign Key zu Pot)</summary>
        public int PotId { get; set; }

        /// <summary>Navigation-Property: Referenz zum Pot</summary>
        public Pot Pot { get; set; }
    }
}
