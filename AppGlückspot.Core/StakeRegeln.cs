using AppGlueckspot.Core;
using System;
using System.Collections.Generic;
using System.Reflection.Metadata.Ecma335;
using System.Text;

namespace AppGlückspot.Core
{
    public class StakeRegeln
    {

        public bool AddStake(User user, Pot pot, decimal tickets)
        {
            if (tickets <= user.Tickets)
            {
                pot.Prize += tickets;
                user.Tickets -= tickets;
                return true;
            }
            return false;
        }
    }
}
