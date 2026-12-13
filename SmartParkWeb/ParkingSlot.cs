//RAWAN
namespace SmartPark
{
    public enum SlotStatus { Available, Occupied, Reserved }

    public class ParkingSlot
    {
        public string Id { get; }
        public char Zone { get; }
        public SlotStatus Status { get; set; } = SlotStatus.Available;
        public string? PlateNumber { get; set; }

        public ParkingSlot(char zone, int number)
        {
            Zone = zone;
            Id = zone.ToString() + number;
        }
    }
}
//RAWAN