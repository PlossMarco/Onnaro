using AppGlueckspot.Core;
using System;
using System.Collections.Generic;
using System.Reflection.Emit;
using System.Text;

namespace AppGlückspot.Core
{
    public class DrawRegeln
    {
        public Participation ExecuteDraw(List<Participation> stakes)
        {
            if (stakes.Count == 0) return null;

            Random rnd = new Random();

            var gesamt = stakes.Sum(s => s.Stake);
            var zufall = (decimal)rnd.NextDouble() * gesamt;
            decimal laufendeSumme = 0;

            foreach (var item in stakes)
            {
                laufendeSumme += item.Stake;

                if (laufendeSumme >= zufall)
                {
                    return item;
                }
            }
            return stakes.Last();
        }
    }
}
