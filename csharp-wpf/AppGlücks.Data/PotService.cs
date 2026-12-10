using AppGlückspot.Core;
using AppGlueckspot.Core;
using System;
using System.Collections.Generic;
using System.Text;
using System.Xml.Linq;

namespace AppGlueckspot.Data
{
    /// <summary>
    /// Pot-Service: Verwaltet die Lotterie-Pots (Jackpots).
    ///
    /// Verantwortlichkeiten:
    /// - Erstellen neuer Pots
    /// - Abrufen aller Pots
    /// - Aktualisieren von Pot-Informationen (Prize, Payout-Zeit)
    ///
    /// Standard-Pots: Die App erstellt automatisch 4 Pots beim Start
    /// (Daily, Weekly, Monthly, Yearly) in MainWindow.cs
    /// </summary>
    public class PotService
    {
        /// <summary>
        /// Erstellt einen neuen Pot in der Datenbank.
        /// Wird normalerweise nur beim App-Start für die 4 Standard-Pots aufgerufen.
        /// </summary>
        /// <param name="name">Name des Pots (z.B. "Daily Pot")</param>
        /// <param name="prize">Anfangs-Jackpot-Betrag (normalerweise 0)</param>
        /// <param name="payout">Zeitpunkt der ersten Ziehung</param>
        /// <param name="runtime">Ziehungsfrequenz (Tag/Woche/Monat/Jahr)</param>
        /// <returns>Der erstellte Pot</returns>
        public Pot AddPot(string name, decimal prize, DateTime payout, Runtime runtime)
        {
            using var context = new AppDbContext();
            var pot = new Pot { Name = name, Prize = prize, Payout = payout, Runtime = runtime };
            context.Pots.Add(pot);
            context.SaveChanges();
            return pot;
        }

        /// <summary>
        /// Ruft alle verfügbaren Pots ab.
        /// Wird auf der HomePage angezeigt zum Auswählen und Einsetzen.
        /// </summary>
        /// <returns>Liste aller Pots</returns>
        public List<Pot> GetAllPots()
        {
            using var context = new AppDbContext();
            return context.Pots.ToList();
        }

        /// <summary>
        /// Aktualisiert Prize und Payout-Zeit eines Pots.
        ///
        /// Verwendet von:
        /// - HomePage.Timer_Tick: Aktualisiert Prize nach Einsätzen, Payout nach Ziehung
        /// - DrawService.AddDraw: Setzt Prize auf 0 und Payout auf nächste Ziehungszeit
        /// </summary>
        /// <param name="potId">ID des zu aktualisierenden Pots</param>
        /// <param name="newPrize">Neuer Jackpot-Betrag</param>
        /// <param name="newPayout">Neue Ziehungszeit</param>
        /// <returns>true wenn erfolgreich, false wenn Pot nicht gefunden</returns>
        public bool UpdatePot(int potId, decimal newPrize, DateTime newPayout)
        {
            using var context = new AppDbContext();
            var pot = context.Pots.FirstOrDefault(p => p.Id == potId);

            // Validierung: Pot muss existieren
            if (pot == null)
                return false;

            pot.Prize = newPrize;
            pot.Payout = newPayout;
            context.SaveChanges();
            return true;
        }
    }
}
