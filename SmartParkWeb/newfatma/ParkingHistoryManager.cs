using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text.Json;
using SmartPark.Models;
using SmartPark.DataStructures;

namespace SmartPark
{
    public class ParkingHistoryManager
    {
        private readonly ParkingHistoryLinkedList history;
        private readonly ParkingHistoryBST searchTree;

        private int nextRecordId = 1;

        private readonly string _dataFile =
            Path.Combine(
                Directory.GetCurrentDirectory(),
                "App_Data",
                "history.json"
            );

        private const decimal HourlyRate = 50m;

        public ParkingHistoryManager()
        {
            history = new ParkingHistoryLinkedList();
            searchTree = new ParkingHistoryBST();

            LoadHistory();
        }

        // Add a new parking record
        public void AddRecord(ParkingRecord record)
        {
            if (record == null)
                throw new ArgumentNullException(nameof(record));

            history.AddLast(record);
            searchTree.Insert(record);

            if (record.RecordId >= nextRecordId)
                nextRecordId = record.RecordId + 1;

            SaveHistory();
        }

        // Record vehicle entry
        public ParkingRecord AddEntry(string plate, string slotId)
        {
            if (string.IsNullOrWhiteSpace(plate))
                throw new ArgumentException(
                    "Plate number cannot be empty.",
                    nameof(plate)
                );

            if (string.IsNullOrWhiteSpace(slotId))
                throw new ArgumentException(
                    "Slot ID cannot be empty.",
                    nameof(slotId)
                );

            var record = new ParkingRecord
            {
                RecordId = nextRecordId++,
                PlateNumber = plate.Trim(),
                SlotId = slotId,
                EntryTime = DateTime.Now,
                Status = "Active"
            };

            AddRecord(record);

            return record;
        }

        // Record vehicle exit
        public bool CompleteExit(string plate)
{
    var record = history.GetAll()
        .LastOrDefault(r =>
            r.PlateNumber.Equals(
                plate,
                StringComparison.OrdinalIgnoreCase)
            && r.Status == "Active");

    if (record == null)
        return false;

    record.ExitTime = DateTime.Now;

    TimeSpan duration =
        record.ExitTime.Value - record.EntryTime;

    record.DurationHours = duration.TotalHours;
    record.DurationMinutes = duration.TotalMinutes;

    const decimal hourlyRate = 50m;

    record.Fee = Math.Round(
        (decimal)record.DurationMinutes * hourlyRate / 60m,
        2
    );

    record.Status = "Completed";

    SaveHistory();

    return true;
}

        // Get all parking records
        public List<ParkingRecord> GetAllRecords()
        {
            return history.GetAll();
        }

        // Find a record by its ID
        public ParkingRecord? FindById(int id)
        {
            return searchTree.SearchById(id);
        }

        // Find all records for a vehicle
        public List<ParkingRecord> FindByPlate(string plate)
        {
            if (string.IsNullOrWhiteSpace(plate))
                return new List<ParkingRecord>();

            return searchTree.SearchByPlate(plate.Trim());
        }

        // Get records by entry date
        public List<ParkingRecord> GetRecordsByDate(DateTime date)
        {
            return history.GetAll()
                .Where(r => r.EntryTime.Date == date.Date)
                .ToList();
        }

        // Load records from JSON file
        private void LoadHistory()
        {
            if (!File.Exists(_dataFile))
                return;

            string json = File.ReadAllText(_dataFile);

            var records =
                JsonSerializer.Deserialize<List<ParkingRecord>>(json);

            if (records == null)
                return;

            foreach (var record in records)
            {
                history.AddLast(record);
                searchTree.Insert(record);

                if (record.RecordId >= nextRecordId)
                    nextRecordId = record.RecordId + 1;
            }
        }

        // Save records to JSON file
        private void SaveHistory()
        {
            string? directory = Path.GetDirectoryName(_dataFile);

            if (!string.IsNullOrEmpty(directory))
                Directory.CreateDirectory(directory);

            string json = JsonSerializer.Serialize(
                history.GetAll(),
                new JsonSerializerOptions
                {
                    WriteIndented = true
                }
            );

            File.WriteAllText(_dataFile, json);
        }
    }
}