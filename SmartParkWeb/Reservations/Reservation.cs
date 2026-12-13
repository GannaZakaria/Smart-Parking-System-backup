namespace SmartPark
{
    public class Reservation
    {
        public int ReservationId { get; set; }

        public string CustomerName { get; set; } = "";

        public string PlateNumber { get; set; } = "";

        public string SlotId { get; set; } = "";

        public DateTime StartTime { get; set; }

        public DateTime EndTime { get; set; }

        public string Status { get; set; } = "Pending";
    }
}