/* =====================================================
   LOGIN
===================================================== */
async function loginUser(event){
event.preventDefault();

const email=document.getElementById("email").value;
const password=document.getElementById("password").value;
const role=document.getElementById("role").value;

const res=await fetch(
"http://localhost:5000/api/auth/login",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({email,password,role})
});

const data=await res.json();

if(res.ok){

if(data.role==="Receptionist")
window.location.href="dashboard.html";

else if(data.role==="Patient"){
localStorage.setItem("patientName",data.name);
window.location.href="patient.html";
}

else if(data.role==="Doctor"){
localStorage.setItem("doctorName",data.name);
window.location.href="doctor.html";
}

}else alert(data.error||"Login Failed");
}


/* =====================================================
   REGISTER
===================================================== */
async function registerUser(e){
e.preventDefault();

const res=await fetch(
"http://localhost:5000/api/auth/register",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
name:regName.value,
email:regEmail.value,
password:regPassword.value,
role:regRole.value
})
});

const data=await res.json();

if(res.ok){
alert("Registered Successfully");
window.location.href="login.html";
}else alert(data.error);
}


/* =====================================================
   PATIENT MENU SWITCH
===================================================== */
function showPatientSection(id){

document.querySelectorAll(".patient-section")
.forEach(s=>s.style.display="none");

document.getElementById(id).style.display="block";

if(id==="doctorSection")
loadDoctorsForPatient();

if(id==="historySection"){
const name=localStorage.getItem("patientName");
loadPatientAppointments(name);
}
}


/* =====================================================
   LOAD DOCTORS FOR PATIENT
===================================================== */
async function loadDoctorsForPatient(){

const res=await fetch("http://localhost:5000/api/doctors");
const doctors=await res.json();

doctorSelect.innerHTML="<option>Select Doctor</option>";
availableDoctors.innerHTML="";

doctors.forEach(doc=>{

const op=document.createElement("option");
op.value=`${doc.name}|${doc.specialization}`;
op.textContent=
`${doc.name} (${doc.specialization}) - ${doc.timings}`;
doctorSelect.appendChild(op);

const li=document.createElement("li");
li.className="patient-doctor-item";
li.innerText=
`${doc.name} - ${doc.specialization} (${doc.timings})`;
availableDoctors.appendChild(li);

});
}


/* =====================================================
   BOOK APPOINTMENT
===================================================== */
async function bookAppointment(e){
e.preventDefault();

const patientName=localStorage.getItem("patientName");

if(!doctorSelect.value)
return alert("Select Doctor");

const [doctorName,specialization]=
doctorSelect.value.split("|");

const res=await fetch(
"http://localhost:5000/api/appointments/book",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
patientName,
doctorName,
specialization,
problem:problem.value,
date:date.value,
time:time.value
})
});

if(res.ok){

popupMessage.innerText=
"Appointment Booked Successfully";

popupMessage.style.display="block";

setTimeout(()=>{
popupMessage.style.display="none";
},3000);

loadPatientAppointments(patientName);
e.target.reset();
}
}


/* =====================================================
   PATIENT HISTORY
===================================================== */
async function loadPatientAppointments(name){

const res=await fetch(
`http://localhost:5000/api/appointments/patient/${name}`);

const data=await res.json();

appointmentsList.innerHTML="";

if(data.length===0){
appointmentsList.innerHTML="<li>No Appointments</li>";
return;
}

data.forEach(a=>{
const li=document.createElement("li");
li.innerText=
`${a.date} ${a.time} - ${a.doctorName}`;
appointmentsList.appendChild(li);
});
}


/* =====================================================
   RECEPTIONIST SWITCH
===================================================== */
function showSection(id){

document.querySelectorAll(".panel-section")
.forEach(sec=>sec.style.display="none");

document.getElementById(id).style.display="block";

if(id==="doctorListSection")
loadDoctorsForReceptionist();

if(id==="bookingsSection")
loadBookings();

if(id==="graphSection")
loadBookingGraph();
}


/* =====================================================
   ADD DOCTOR
===================================================== */
async function addDoctor(e){
e.preventDefault();

const res=await fetch(
"http://localhost:5000/api/doctors",{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify({
name:docName.value,
specialization:docSpecialization.value,
timings:docTimings.value
})
});

if(res.ok){
alert("Doctor Added Successfully");
e.target.reset();
loadDoctorsForReceptionist();
}
}


/* =====================================================
   DOCTOR LIST RECEPTIONIST
===================================================== */
async function loadDoctorsForReceptionist(){

const res=await fetch(
"http://localhost:5000/api/doctors");

const doctors=await res.json();

doctorList.innerHTML="";

doctors.forEach(doc=>{

const li=document.createElement("li");

li.innerHTML=`
<span>
<strong>${doc.name}</strong>
(${doc.specialization}) - ${doc.timings}
</span>
<button onclick="deleteDoctor('${doc._id}')">
Delete
</button>
`;

doctorList.appendChild(li);

});
}


/* =====================================================
   DELETE DOCTOR
===================================================== */
async function deleteDoctor(id){

if(!confirm("Delete Doctor?")) return;

await fetch(
"http://localhost:5000/api/doctors/"+id,
{method:"DELETE"});

loadDoctorsForReceptionist();
}


/* =====================================================
   BOOKINGS
===================================================== */
async function loadBookings(){

const res=await fetch(
"http://localhost:5000/api/appointments");

const data=await res.json();

bookingList.innerHTML="";

data.forEach(b=>{
const li=document.createElement("li");
li.innerText=
`${b.date} - ${b.patientName} with ${b.doctorName}`;
bookingList.appendChild(li);
});
}


/* =====================================================
   GRAPH
===================================================== */
let chart;

async function loadBookingGraph(){

const res=await fetch(
"http://localhost:5000/api/appointments");

const bookings=await res.json();

const grouped = {};

// count bookings per date
bookings.forEach(b => {
  grouped[b.date] = (grouped[b.date] || 0) + 1;
});


const sortedDates = Object.keys(grouped).sort(
  (a, b) => new Date(a) - new Date(b)
);

// get sorted values
const sortedValues = sortedDates.map(date => grouped[date]);

if(chart) chart.destroy();
chart = new Chart(bookingChart, {
  type: "bar",
  data: {
    labels: sortedDates,
    datasets: [{
      label: "Daily Bookings",
      data: sortedValues,
      backgroundColor: "#2563eb"
    }]
  }
});
}


/* =====================================================
   DOCTOR PANEL
===================================================== */
function loadDoctorAppointments(status="All"){

let doctorName = localStorage.getItem("doctorName");

if(!doctorName) return;

// IMPORTANT: match exactly what backend stores
doctorName = doctorName.trim();

fetch(`http://localhost:5000/api/appointments/doctor/${doctorName}`)
.then(res => res.json())
.then(data => {

doctorAppointments.innerHTML="";

if(data.length === 0){
doctorAppointments.innerHTML="<li>No Appointments</li>";
return;
}

data
.filter(a => {
if(status==="All") return true;
if(status==="Completed") return a.status==="Completed";
if(status==="Cancelled") return a.status==="Cancelled";
if(status==="Pending") return !a.status || a.status==="Pending";
})
.forEach(a=>{

const li=document.createElement("li");
let buttonHTML = "";

// ALL → only Complete button
if(status === "All"){
  buttonHTML = `
    <button style="background:green;color:white"
      onclick="updateAppointmentStatus('${a._id}','Completed')">
      Complete
    </button>
  `;
}

// PENDING → red Pending
else if(status === "Pending"){
  buttonHTML = `
    <button style="background:red;color:white">
      Pending
    </button>
  `;
}

// COMPLETED → green Completed
else if(status === "Completed"){
  buttonHTML = `
    <button style="background:green;color:white">
      Completed
    </button>
  `;
}

// CANCELLED → red Cancelled
else if(status === "Cancelled"){
  buttonHTML = `
    <button style="background:red;color:white">
      Cancelled
    </button>
  `;
}
li.innerHTML=`

<div>
<b>${a.patientName}</b><br>
Problem: ${a.problem}<br>
Date: ${a.date}<br>
Time: ${a.time}<br>
Status: ${a.status || "Pending"}
</div>
<div>

${status === "All" ? `
  <button style="background:green;color:white"
    onclick="updateAppointmentStatus('${a._id}','Completed')">
    Complete
  </button>
` : ""}

${status === "Pending" ? `
  <button style="background:red;color:white">
    Pending
  </button>
` : ""}

${status === "Completed" ? `
  <button style="background:green;color:white">
    Completed
  </button>
` : ""}

${status === "Cancelled" ? `
  <button style="background:red;color:white">
    Cancelled
  </button>
` : ""}

</div>
`;

doctorAppointments.appendChild(li);

});

});

}
/* =====================================================
   LOAD DOCTORS FOR HOME PAGE CARDS
===================================================== */

async function loadDoctorsForHomeCards(){

  try{

    const res =
      await fetch("http://localhost:5000/api/doctors");

    const doctors = await res.json();

    const container =
      document.getElementById("homeDoctorList");

    if(!container) return;

    container.innerHTML="";

    doctors.forEach((doc,index)=>{

      const card=document.createElement("div");
      card.className="doctor-card";

      /* IMAGE FROM images FOLDER */
      const imgNo = (index % 4) + 1;

      const doctorName =
        doc.name.startsWith("Dr.")
        ? doc.name
        : "Dr." + doc.name;

      card.innerHTML = `
        <img 
          src="images/doctor${imgNo}.jpg"
          alt="Doctor"
          onerror="this.src='images/doctor1.jpg'"
        >

        <div class="doctor-info">
          <h3>${doctorName}</h3>

          <p class="specialization">
            ${doc.specialization}
          </p>

          <p>${doc.timings}</p>

          <button class="book-btn"
            onclick="bookDoctor('${doc.name}','${doc.specialization}')">
            Book Appointment
          </button>
        </div>
      `;

      container.appendChild(card);
    });

  }catch(err){
    console.log("Doctor load error",err);
  }
}
/* =====================================================
   BOOK FROM HOME
===================================================== */
function bookDoctor(name,specialization){

localStorage.setItem(
"selectedDoctor",
name+"|"+specialization);

window.location.href="patient.html";
}


/* =====================================================
   SAFE AUTO LOAD
===================================================== */
window.addEventListener("DOMContentLoaded",()=>{

if(document.getElementById("doctorList"))
loadDoctorsForReceptionist();

if(document.getElementById("availableDoctors"))
loadDoctorsForPatient();

if(document.getElementById("doctorAppointments"))
loadDoctorAppointments();

if(document.getElementById("homeDoctorList"))
loadDoctorsForHomeCards();
if(document.getElementById("patientDashboardList"))
loadPatientDashboard();

const patientName=
localStorage.getItem("patientName");

if(patientName &&
document.getElementById("appointmentsList"))
loadPatientAppointments(patientName);

});
/* =====================================================
   PATIENT DASHBOARD (HOME → MY DASHBOARD)
   Shows patient bookings safely
===================================================== */
/* =========================================
   PATIENT DASHBOARD APPOINTMENTS
========================================= */

async function loadPatientDashboard(){

const patientName =
localStorage.getItem("patientName");

if(!patientName) return;

const res = await fetch(
`http://localhost:5000/api/appointments/patient/${patientName}`
);

const data = await res.json();

const container =
document.getElementById("patientDashboardList");

if(!container) return;

container.innerHTML="";

if(data.length===0){
container.innerHTML="<p>No Appointments Found</p>";
return;
}

data.forEach(a=>{


const doctorName =
a.doctorName.startsWith("Dr.")
? a.doctorName
: "Dr." + a.doctorName;

const card=document.createElement("div");
card.className="appointment-card";

card.innerHTML=`
<h3>${doctorName}</h3>

<p><strong>Patient:</strong> ${a.patientName}</p>

<p><strong>Date:</strong> ${a.date}</p>

<p><strong>Time:</strong> ${a.time}</p>

<p><strong>Problem:</strong> ${a.problem}</p>
`;

container.appendChild(card);

});

}
/* =====================================================
   PATIENT DASHBOARD LOAD
===================================================== */

async function loadPatientDashboard(){

const patientName =
localStorage.getItem("patientName");

if(!patientName) return;

try{

const res = await fetch(
`http://localhost:5000/api/appointments/patient/${patientName}`
);

const appointments = await res.json();

const container =
document.getElementById("patientDashboardList");

if(!container) return;

container.innerHTML="";

if(appointments.length===0){
container.innerHTML="<p>No Appointments Found</p>";
return;
}

appointments.forEach(a=>{

const card=document.createElement("div");
card.className="appointment-card";

card.innerHTML=`
<h3>${a.doctorName}</h3>
<p><b>Date:</b> ${a.date}</p>
<p><b>Time:</b> ${a.time}</p>
<p><b>Problem:</b> ${a.problem}</p>
`;

container.appendChild(card);

});

}catch(err){
console.log("Dashboard Load Error",err);
}

}
/* =====================================================
   DOCTOR MODULE STATUS FILTER
===================================================== */

function loadDoctorAppointmentsByStatus(status){

const doctorName = localStorage.getItem("doctorName");

if(!doctorName) return;

fetch(`http://localhost:5000/api/appointments/doctor/${doctorName}`)
.then(res=>res.json())
.then(data=>{

doctorAppointments.innerHTML="";

data
.filter(a => status==="All" || a.status===status)
.forEach(a=>{

const li=document.createElement("li");

li.innerHTML=`

<div>

<b>${a.patientName}</b><br>
Problem: ${a.problem}<br>
Date: ${a.date}<br>
Time: ${a.time}<br>
Status: ${a.status || "Pending"}

</div>

<div>

<button onclick="updateAppointmentStatus('${a._id}','Completed')">
Complete
</button>

<button onclick="updateAppointmentStatus('${a._id}','Cancelled')">
Cancel
</button>

</div>

`;

doctorAppointments.appendChild(li);

});

});

}


/* =====================================================
   UPDATE APPOINTMENT STATUS
===================================================== */

async function updateAppointmentStatus(id,status){

try{

await fetch(
`http://localhost:5000/api/appointments/status/${id}`,
{
method:"PUT",
headers:{
"Content-Type":"application/json"
},
body:JSON.stringify({status})
});

loadDoctorAppointmentsByStatus("All");

}catch(err){

console.log("Status update error",err);

}

}


/* =====================================================
   DOCTOR SIDEBAR BUTTON SUPPORT
===================================================== */


function loadDoctorAppointments(status="All"){

let doctorName = localStorage.getItem("doctorName");

if(!doctorName) return;

/* ensure doctor name matches database */
if(!doctorName.startsWith("Dr.")){
doctorName = "Dr." + doctorName;
}

fetch(`http://localhost:5000/api/appointments/doctor/${doctorName}`)
.then(res => res.json())
.then(data => {

doctorAppointments.innerHTML="";

if(data.length === 0){
doctorAppointments.innerHTML="<li>No Appointments</li>";
return;
}

data
.filter(a => status==="All" || a.status===status)
.forEach(a=>{

const li=document.createElement("li");

li.innerHTML=`

<div>
<b>${a.patientName}</b><br>
Problem: ${a.problem}<br>
Date: ${a.date}<br>
Time: ${a.time}<br>
Status: ${a.status || "Pending"}
</div>

<div>
<button onclick="updateAppointmentStatus('${a._id}','Completed')">
Complete
</button>

<button onclick="updateAppointmentStatus('${a._id}','Cancelled')">
Cancel
</button>
</div>

`;

doctorAppointments.appendChild(li);

});

});

}
function showHomeDoctors(){

const section =
document.getElementById("homeDoctorSection");

section.style.display="block";

loadDoctorsForHomeCards();

section.scrollIntoView({
behavior:"smooth"
});

}
async function loadMedicalRecords(){

const name = document.getElementById("patientSearch").value;

if(!name) return alert("Enter Patient Name");

const res = await fetch(
`http://localhost:5000/api/appointments/patient/${name}`
);

const data = await res.json();

const container = document.getElementById("recordsList");

container.innerHTML="";

if(data.length===0){
container.innerHTML="<li>No Records Found</li>";
return;
}

data.forEach(r=>{

const li=document.createElement("li");

li.innerHTML=`
Patient: ${r.patientName} <br>
Doctor: ${r.doctorName} <br>
Problem: ${r.problem} <br>
Date: ${r.date} <br>
Time: ${r.time} <br>
Status: ${r.status}
`;

container.appendChild(li);

});

}
function setActive(el){
  document.querySelectorAll(".menu-btn")
  .forEach(btn => btn.classList.remove("active"));

  el.classList.add("active");
}
+ `<button style="background:red;color:white;margin-left:10px;"
   onclick="cancelAppointment('${a._id}')">
   Cancel
 </button>`

function cancelAppointment(id){
  let bookings = JSON.parse(localStorage.getItem("bookings")) || [];

  bookings = bookings.map(b => {
    if(b._id == id){
      b.status = "Cancelled";
    }
    return b;
  });

  localStorage.setItem("bookings", JSON.stringify(bookings));

  alert("Appointment Cancelled");

  location.reload();
}