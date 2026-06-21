using AppGlückspot.Core;
using AppGlueckspot.Core;
using System;
using System.Collections.Generic;
using System.Text;
using System.Xml.Linq;

namespace AppGlueckspot.Data
{
    public class PotService
    {
        public Pot AddPot(string name, decimal prize, DateTime payout, Runtime runtime)
        {
            using var context = new AppDbContext();
            var pot = new Pot { Name = name, Prize = prize, Payout = payout, Runtime = runtime};
            context.Pots.Add(pot);
            context.SaveChanges();
            return pot;
        }
        public List<Pot> GetAllPots()
        {
            using var context = new AppDbContext();
            return context.Pots.ToList();
        }

        public void UpdatePot(int potId, decimal newPrize, DateTime newPayout)
        {
            using var context = new AppDbContext();
            var pot = context.Pots.FirstOrDefault(p => p.Id == potId);
            pot.Prize = newPrize;
            pot.Payout = newPayout;
            context.SaveChanges();
        }

    }
}
