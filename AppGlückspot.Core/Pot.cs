using System;

namespace AppGlueckspot.Core
{
    public class Pot
    {
        // Properties
        public int Id { get; set; }
        public string Name { get; set; }
        public decimal Prize { get; set; }
        public DateTime Payout { get; set; }
        public Runtime Runtime { get; set;  }
    }
}
