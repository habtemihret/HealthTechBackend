const User = require("../models/User");
const DoctorRequest = require("../models/DoctorRequest");

// @desc    Get list of all available doctors for patients
// @route   GET /api/patient/doctors
// @access  Private (Patient)
const getPatientDoctors = async (req, res) => {
  try {
    const doctors = await User.find({ role: "doctor" }).select(
      "name email phone specialty department experience avatar bio"
    );

    res.status(200).json(doctors);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Send a request to add an existing doctor to patient's care team
// @route   POST /api/patient/doctors/request
// @access  Private (Patient)
const requestDoctor = async (req, res) => {
  try {
    const patientId = req.user._id;
    const { doctorId, note } = req.body;

    if (!doctorId) {
      return res.status(400).json({ message: "Doctor ID is required" });
    }

    const doctor = await User.findOne({ _id: doctorId, role: "doctor" }).select(
      "name email phone specialty department experience avatar bio"
    );
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    const existingRequest = await DoctorRequest.findOne({
      patient: patientId,
      doctor: doctorId,
    });

    if (existingRequest) {
      return res.status(400).json({
        message: `Request already ${existingRequest.status}`,
        request: existingRequest,
      });
    }

    const request = await DoctorRequest.create({
      patient: patientId,
      doctor: doctorId,
      note: note || "",
      status: "pending",
    });

    res.status(201).json({
      message: "Doctor request sent successfully",
      request,
      doctor,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Doctor request already exists" });
    }
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get logged-in patient's doctor requests
// @route   GET /api/patient/doctors/requests
// @access  Private (Patient)
const getMyDoctorRequests = async (req, res) => {
  try {
    const requests = await DoctorRequest.find({ patient: req.user._id })
      .populate("doctor", "name email phone specialty department experience avatar bio")
      .sort({ createdAt: -1 });

    res.status(200).json(requests);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Add / Register a new doctor (Admin / Registration)
// @route   POST /api/patient/doctors
// @access  Private
const addNewDoctor = async (req, res) => {
  try {
    const { name, email, password, phone, specialty, department, experience, bio } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Doctor with this email already exists" });
    }

    const doctor = new User({
      name,
      email,
      password: password || "123456",
      phone,
      role: "doctor",
      specialty: specialty || "General Practice",
      department: department || "General Medicine",
      experience: experience || "0 years",
      bio: bio || "",
    });

    await doctor.save();

    res.status(201).json({
      message: "New doctor registered successfully",
      doctor: {
        _id: doctor._id,
        name: doctor.name,
        email: doctor.email,
        phone: doctor.phone,
        specialty: doctor.specialty,
        role: doctor.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update logged-in patient's profile
// @route   PUT /api/patient/profile
// @access  Private (Patient)
const updatePatientProfile = async (req, res) => {
  try {
    const patientId = req.user._id;
    const { name, phone, age, gender, bloodGroup, condition, medicalHistory, bloodPressure, heartRate, temperature } = req.body;

    const patient = await User.findById(patientId);
    if (!patient) {
      return res.status(404).json({ message: "Patient profile not found" });
    }

    if (name) patient.name = name;
    if (phone) patient.phone = phone;
    if (age) patient.age = age;
    if (gender) patient.gender = gender;
    if (bloodGroup) patient.bloodGroup = bloodGroup;
    if (condition) patient.condition = condition;
    if (medicalHistory) patient.medicalHistory = medicalHistory;
    if (bloodPressure) patient.bloodPressure = bloodPressure;
    if (heartRate) patient.heartRate = heartRate;
    if (temperature) patient.temperature = temperature;

    const updatedPatient = await patient.save();

    res.status(200).json({
      message: "Patient profile updated successfully",
      patient: updatedPatient,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {
  getPatientDoctors,
  requestDoctor,
  getMyDoctorRequests,
  addNewDoctor,
  updatePatientProfile,
};
