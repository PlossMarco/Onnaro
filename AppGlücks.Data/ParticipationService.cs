using AppGlückspot.Core;
using AppGlueckspot.Core;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Reflection.Metadata.Ecma335;
using System.Text;
using System.Xml.Linq;

namespace AppGlueckspot.Data
{
    public class ParticipationService
    {
        public bool AddParticipation(int userId, int potId, decimal einsatz)
        {
            using var context = new AppDbContext();
            // Refresh user to prevent stale data race condition
            var user = context.Users.FirstOrDefault(u => u.Id == userId);
            var pot = context.Pots.FirstOrDefault(p => p.Id == potId);

            if (user == null || pot == null)
                return false;

            if (einsatz <= 0)
                return false;

            // Re-check tickets AFTER database load (prevents race condition)
            if (einsatz > user.Tickets)
                return false;

            user.Tickets -= einsatz;
            pot.Prize += einsatz;

            var bestehend = context.Participations.FirstOrDefault(p => p.UserId == userId && p.PotId == potId);
            if (bestehend != null)
            {
                bestehend.Stake += einsatz;
            }
            else
            {
                var participation = new Participation { UserId = userId, PotId = potId, Stake = einsatz };
                context.Participations.Add(participation);
            }

            context.SaveChanges();
            return true;
        }
        public List<Participation> ParticipationsOfUser(int userId)
        {
            using var context = new AppDbContext();
            return context.Participations.Where(p => p.UserId == userId).ToList();
        }
}
}
