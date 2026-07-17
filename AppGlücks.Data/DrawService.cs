using AppGlückspot.Core;
using AppGlueckspot.Core;
using System;
using System.Collections.Generic;
using System.Text;

namespace AppGlueckspot.Data
{
    /// <summary>
    /// Ziehungs-Service: Verwaltet die Durchführung von Lotterie-Ziehungen.
    ///
    /// Verantwortlichkeiten:
    /// - Durchführen einer Ziehung (Gewinnerauswahl)
    /// - Speichern von Ziehungsergebnissen
    /// - Bereinigung von Einsätzen nach Ziehung
    /// - Abrufen der letzten Ziehungen
    /// </summary>
    public class DrawService
    {
        /// <summary>
        /// Führt eine Ziehung für einen Pot durch und speichert das Ergebnis.
        ///
        /// Ablauf:
        /// 1. Lade alle Participations (Einsätze) für diesen Pot
        /// 2. Verwende DrawRegeln für gewichtete Auswahl des Gewinners
        /// 3. Erstelle Draw-Eintrag mit Gewinner und Jackpot-Betrag
        /// 4. LÖSCHE alle Participations (eine Ziehung ist vorbei, Reset für nächste Runde)
        /// 5. Speichere Änderungen
        ///
        /// ⚠️ WICHTIG: Participations werden nach der Ziehung gelöscht!
        /// Das ermöglicht eine neue Ziehungsrunde ohne Datenmüll.
        /// </summary>
        /// <param name="potId">ID des Pots, der gezogen werden soll</param>
        /// <returns>Der erstellte Draw mit Gewinner-Info, oder null wenn keine Teilnehmer</returns>
        public Draw? AddDraw(int potId)
        {
            using var context = new AppDbContext();

            // Lade Pot-Info
            var pot = context.Pots.FirstOrDefault(p => p.Id == potId);

            // Lade alle Teilnehmer-Einsätze für diesen Pot
            var teilnehmer = context.Participations.Where(p => p.PotId == potId).ToList();

            // Wende DrawRegeln an: wähle Gewinner basierend auf Einsatzhöhe
            var regeln = new DrawRegeln();
            var gewinner = regeln.ExecuteDraw(teilnehmer);

            // Kein Gewinner möglich, wenn keine Teilnehmer
            if (gewinner == null)
                return null;

            // Erstelle Draw-Eintrag (speichert Gewinner, Auszahlung, Zeit)
            var draw = new Draw
            {
                PotId = potId,
                UserId = gewinner.UserId,
                Payout = pot.Prize,           // Snapshot des Jackpots
                Drawing = DateTime.Now
            };
            context.Draws.Add(draw);

            // Lösche alle Stakes für diesen Pot (Ziehungsrunde ist vorbei)
            // Nächste Runde kann ohne alte Daten starten
            foreach (var participation in teilnehmer)
                context.Participations.Remove(participation);

            // Speichere Änderungen transaktional
            context.SaveChanges();

            // Log durchgeführte Ziehung
            new AuditService().LogEvent("DRAW", userId: gewinner.UserId,
                details: $"winner_id: {gewinner.UserId}, pot_id: {potId}, payout: {pot.Prize}");

            return draw;
        }

        /// <summary>
        /// Ruft die letzten 5 Ziehungs-Ergebnisse ab.
        /// Wird auf der WinnersPage angezeigt.
        /// </summary>
        /// <returns>Die 5 letzten Draws, chronologisch rückwärts sortiert</returns>
        public List<Draw> LastDraws()
        {
            using var context = new AppDbContext();

            // Lade die 5 jüngsten Draws, neueste zuerst
            return context.Draws.OrderByDescending(d => d.Drawing).Take(5).ToList();
        }
    }
}
