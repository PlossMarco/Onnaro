using System;

namespace AppGlueckspot.Core
{
    public class Draw
    {
        // Properties
        public int DrawId { get; set; }
        public decimal Payout { get; set; }
        public int UserId { get; set; }
        public User User { get; set; }
        public int PotId { get; set; }
        public Pot Pot { get; set; }
        public DateTime Drawing { get; set; }

    }
}
