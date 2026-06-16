namespace AppGlueckspot.Core
{
    public class Participation
    {
        // Properties
        public decimal Stake { get; set; }
        public int UserId { get; set; }
        public User User { get; set; }
        public int PotId { get; set; }
        public Pot Pot { get; set; }
    }
}
