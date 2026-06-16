using AppGlueckspot.Core;
using System;
using System.Collections.Generic;
using System.Text;

namespace AppGlückspot.Core
{
    public class TicketRegeln
    {
        public void AdWatch(User user)
        {
            user.Tickets++;
        }
    }
}
