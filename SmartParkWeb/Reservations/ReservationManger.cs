using System;
using System.Collections.Generic;
using System.Linq;

namespace SmartPark
{
    public class ReservationManager
    {
        private readonly PriorityQueue<Reservation, (DateTime, int)> _reservationQueue = new();

        private readonly List<Reservation> _reservations = new();

        private readonly ParkingSlotManager _slotManager;

        private int _nextId = 1;

        public ReservationManager(ParkingSlotManager slotManager)
        {
            _slotManager = slotManager;
        }

        public List<Reservation> GetAllReservations()
        {
            return _reservations;
        }

        public bool AddReservation(Reservation reservation)
        {
            if (reservation.StartTime <= DateTime.Now)
                return false;

            if (reservation.EndTime <= reservation.StartTime)
                return false;

            var slot = _slotManager.FindSlot(reservation.SlotId);

            if (slot == null || slot.Status == SlotStatus.Occupied)
                return false;

            bool conflict = _reservations.Any(r =>
                r.SlotId == reservation.SlotId &&
                r.Status == "Confirmed" &&
                reservation.StartTime < r.EndTime &&
                reservation.EndTime > r.StartTime
            );

            if (conflict)
                return false;

            reservation.ReservationId = _nextId++;
            reservation.Status = "Confirmed";

            _reservations.Add(reservation);

            _reservationQueue.Enqueue(
                reservation,
                (reservation.StartTime, reservation.ReservationId)
            );

            return true;
        }

        public bool CancelReservation(int id)
        {
            var reservation = _reservations.FirstOrDefault(
                r => r.ReservationId == id &&
                     r.Status == "Confirmed"
            );

            if (reservation == null)
                return false;

            reservation.Status = "Cancelled";
            return true;
        }

        public List<Reservation> GetReservationsByPriority()
        {
            return _reservations
                .Where(r => r.Status == "Confirmed")
                .OrderBy(r => r.StartTime)
                .ThenBy(r => r.ReservationId)
                .ToList();
        }

        public int GetConfirmedReservationsCount()
        {
            return _reservations.Count(r => r.Status == "Confirmed");
        }

        public int GetCancelledReservationsCount()
        {
            return _reservations.Count(r => r.Status == "Cancelled");
        }

        public int GetTotalReservationsCount()
        {
            return _reservations.Count;
        }

        public Reservation? FindReservation(int id)
        {
            return _reservations.FirstOrDefault(r => r.ReservationId == id);
        }
    }
}