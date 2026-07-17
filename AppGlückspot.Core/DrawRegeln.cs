using AppGlueckspot.Core;
using System;
using System.Collections.Generic;
using System.Reflection.Emit;
using System.Text;

namespace AppGlückspot.Core
{
    /// <summary>
    /// Ziehungs-Regeln: Implementiert die Logik für die Gewinnerselektion.
    ///
    /// Verwendet eine gewichtete Zufallsauswahl (Weighted Random Selection):
    /// - Ein User mit 100 Tickets hat 2x höhere Gewinnwahrscheinlichkeit als mit 50 Tickets
    /// - Die Wahrscheinlichkeit ist proportional zur Einsatzhöhe
    /// </summary>
    public class DrawRegeln
    {
        /// <summary>Statische Random-Instanz (verhindert Seeds-Wiederholung bei häufigen Aufrufen)</summary>
        private static readonly Random _random = new Random();
        /// <summary>
        /// Führt eine gewichtete Ziehung durch und wählt einen Gewinner aus.
        ///
        /// Algorithmus:
        /// 1. Summiere alle Stakes auf → Gesamt-Jackpot-Wert
        /// 2. Wähle eine Zufallszahl zwischen 0 und Gesamt
        /// 3. Iteriere durch Stakes und addiere sie
        /// 4. Wenn Summe >= Zufallszahl, ist dieser Teilnehmer der Gewinner
        ///
        /// Beispiel: Stakes = [10, 20, 30] → Zufallszahl = 35
        ///   - Item 1: 10 (< 35, weiter)
        ///   - Item 2: 10+20=30 (< 35, weiter)
        ///   - Item 3: 30+30=60 (>= 35, GEWINNER!)
        /// </summary>
        /// <param name="stakes">Liste der Einsätze aller Teilnehmer</param>
        /// <returns>Die Participation des Gewinners, oder null wenn keine Teilnehmer</returns>
        public Participation ExecuteDraw(List<Participation> stakes)
        {
            if (stakes.Count == 0) return null;

            // Berechne Gesamtjackpot (Summe aller Stakes)
            var gesamt = stakes.Sum(s => s.Stake);

            // Wähle Zufallszahl zwischen 0 und Gesamtjackpot
            var zufall = (decimal)_random.NextDouble() * gesamt;
            decimal laufendeSumme = 0;

            // Iteriere durch Stakes und finde Gewinner
            foreach (var item in stakes)
            {
                laufendeSumme += item.Stake;

                if (laufendeSumme >= zufall)
                {
                    return item;
                }
            }

            // Fallback: letzter Teilnehmer (Sollte nicht vorkommen)
            return stakes.Last();
        }
    }
}
