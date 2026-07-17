using AppGlückspot.Core;
using AppGlueckspot.Core;
using System;
using System.Collections.Generic;
using System.Text;

namespace AppGlueckspot.Data
{
    public class DrawService
    {
        public Draw? AddDraw(int potId)
        {
            using var context = new AppDbContext();
            var pot = context.Pots.FirstOrDefault(p => p.Id == potId);
            var teilnehmer = context.Participations.Where(p => p.PotId == potId).ToList();
            var regeln = new DrawRegeln();
            var gewinner = regeln.ExecuteDraw(teilnehmer);
            if (gewinner == null)
                return null;

            var draw = new Draw { PotId = potId, UserId = gewinner.UserId, Payout =  pot.Prize, Drawing = DateTime.Now };
            context.Draws.Add(draw);

            // Alle Stakes für diesen Pot löschen (Ziehung ist vorbei)
            foreach (var participation in teilnehmer)
                context.Participations.Remove(participation);

            context.SaveChanges();

            return draw;
        }
        public List<Draw> LastDraws()
        {
            using var context = new AppDbContext();

            return context.Draws.OrderByDescending(d => d.Drawing).Take(5).ToList();
        }
    }
}
