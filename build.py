#!/usr/bin/env python3
"""Builds index.html and work/*.html from the content below. Run: python3 build.py"""
import html, pathlib
R = pathlib.Path(__file__).parent; SITE = "https://iitdevv.github.io"
e = html.escape
IM = '<script type="importmap">{"imports":{"three":"%sassets/vendor/three.module.min.js"}}</script>'
MAIL, LI, GH = "idevv001@gmail.com", "https://www.linkedin.com/in/devarshi-patel-474311203", "https://github.com/IITdevv"
RESUME = "assets/Devarshi_Patel_Resume.pdf"

def size(p):
    from PIL import Image
    with Image.open(R / "assets/img" / p) as im: return im.size
def img(p, alt, up="", lazy=True, cls=""):
    w, h = size(p); return f'<img src="{up}assets/img/{p}" width="{w}" height="{h}" alt="{e(alt)}"{" loading=lazy" if lazy else ""}{f" class={cls}" if cls else ""}>'

P = [
 dict(id="moving-ball-balancer", t="Moving ball-balancing platform", w="w7", cover="cover-platform.webp", calt="3D model of the ball-balancing tray on its carriage and track",
  one="A two-axis tray rides a belt-driven carriage and tilts to keep a steel ball centered while the whole thing moves.",
  card="A tray on a moving carriage tilts to keep a ball centered.", key="Peak ball error cut from 40.3 to 5.3 mm in simulation", tags=["LQR / LQG","Kalman filter","MATLAB + Python"],
  facts=[("When","Fall 2026"),("Type","Independent project"),("My part","Everything"),("Status","Simulation complete, hardware prototype in design")],
  scene="platform", label="3D model of the moving ball-balancing platform running its controller live", poster="poster-platform.webp", cap="This model runs the project's real controller in your browser. Its dimensions come from the prototype layout: 200 mm tray, 40 mm servo arms, 80 mm push-rods. Drag to look around.",
  nums=[("40.3 → 5.3 mm","peak ball error in a 2 m/s² carriage move"),("42°","phase margin with the servo-aware design"),("330 / 330","MATLAB and Python runs agree")],
  steps=[("Model it","A reduced rolling model for design, checked against a full rotating-plate model that includes ball spin and contact force.","platform-model.webp","The platform drawn from a logged state of the full simulation","fit"),
         ("Control it","LQR sets the tilt. A Kalman filter estimates ball speed, because the camera only measures position.","platform-feedforward.webp","Plot of ball position with feedback only, feedforward and preview feedforward","fit"),
         ("Stress it","120 runs with changed parameters show where the design breaks, and what the servos must deliver.","platform-robustness.webp","Bar chart of robustness results by controller","fit")],
  ideas=[("State-space modeling","Linearized the ball and tray into a plant with two tilt inputs and two camera outputs."),("LQR and LQG","Chose gains by weighing ball error against tilt effort, then included the servo lag in the design."),("Kalman filtering","Recovered ball velocity from noisy, position-only measurements at 50 Hz."),("Feedforward and preview","Tilted the tray before the carriage accelerates, using its planned motion."),("Actuator sizing","Turned simulated loads into torque and speed requirements for real servos.")],
  note="All results are from simulation. No hardware tests have been run yet.",
  links=[("Full-screen demo","https://iitdevv.github.io/moving-ball-balancing-platform/"),("Code and report","https://github.com/IITdevv/moving-ball-balancing-platform")]),
 dict(id="soft-gripper", t="Soft robotic gripper", w="w5", cover="gripper-open.webp", calt="White three-finger soft gripper standing open on a desk",
  one="Three soft fingers, one servo. Tendons curl the fingers around whatever shape is in front of them.",
  card="Three soft fingers curl around odd shapes using a single servo.", key="Picks up crumpled paper, a pouch and a watch", tags=["CAD","3D printing","Arduino"],
  facts=[("When","Fall 2024"),("Where","Shiv Nadar University"),("Team","2 people"),("My part","Finger and mold CAD, printing, tendon routing, servo code")],
  lead=("gripper-open.webp","The assembled gripper, with its servo in the center piece"), clips=True,
  nums=[("1 servo","closes all three fingers together"),("3 fingers","segmented, flexible and pulled by tendons"),("3 objects","picked up on video: paper ball, pouch, watch")],
  stepsh="From CAD to working hand",
  steps=[("Center piece","Holds the servo and gives the three fingers their mounting faces.","gripper-cad-centre.webp","CAD render of the hexagonal center piece","fit"),
         ("Finger segment","Each block has a channel for the tendon, so pulling it folds the finger.","gripper-cad-segment.webp","CAD render of one finger segment with its tendon hole","fit"),
         ("Casting mold","The printed mold for casting the fingers.","gripper-cad-mold.webp","CAD render of the finger mold","fit"),
         ("Printed parts","The finger segments and center piece, fresh off the printer.","gripper-printed.webp","Printed gripper parts on the printer bed","")],
  ideas=[("Underactuation","One motor drives many joints, so the fingers adapt to the object without sensors."),("Tendon drive","Routed the cords to turn servo rotation into finger curl, with tension released to open."),("Compliant design","Used flexible joints in place of hinges, which makes the grip gentle."),("Design for 3D printing","Split the hand into repeating segments and one center piece that could be printed and assembled.")],links=[]),
 dict(id="autonomous-car", t="Autonomous small car", w="w5", cover="car.webp", calt="Small green autonomous car with ultrasonic sensors on a servo",
  one="A Raspberry Pi Pico car that looks around with a swiveling ultrasonic sensor and steers itself through a track it has never seen.",
  card="Finds its own way through a track it has never seen.", key="Completed the track revealed only on demo day", tags=["Raspberry Pi Pico","Python","Mechanical design"],
  facts=[("When","2023"),("Where","Shiv Nadar University"),("Team","Team project"),("My part","Car design, suspension and the Python control code")],
  lead=("car.webp","The finished car: ultrasonic sensor on a 9 g servo, geared motors on the front wheels"),
  nums=[("Unseen track","revealed only on demo day, and completed"),("1 sensor","swept from side to side by a small servo"),("2 motors","steer the car by turning at different speeds")],
  steps=[("See","A servo sweeps the ultrasonic sensor from side to side to measure the distance to whatever is around the car.",None,None,None),("Decide","Python logic on the Raspberry Pi Pico uses those distances to steer around obstacles.",None,None,None),("Move","Differential drive turns the car. Rubber-band suspension keeps the wheels on the ground.",None,None,None)],
  ideas=[("Sensor scanning","Covered a wide field of view with one cheap sensor instead of several."),("Differential drive","Steered with motor speeds alone, with no steering linkage to build."),("Embedded control","Read sensors, drove motors and made decisions in one loop on the Pico."),("Mechanical design","Designed the frame and a suspension made from rubber bands.")],links=[]),
 dict(id="spherical-robot", t="Rolling and hopping spherical robot", w="w7", cover="cover-sphere.webp", calt="3D view of a transparent spherical robot crossing bumpy ground",
  one="A 15 cm ball moves by shifting a weight inside itself. It rolls where it can and hops over what it can't.",
  card="A 15 cm ball that rolls by shifting an inner weight, and hops over obstacles.", key="Reached the goal on 60 of 60 random terrains", tags=["Hybrid dynamics","Event-based control","MATLAB"],
  facts=[("When","Spring 2026"),("Where","Illinois Tech, Legged Locomotion"),("My part","Everything, individual project"),("Supervisor","Dr. Nelson Rosa")],
  scene="sphere", label="3D replay of the spherical robot rolling and hopping over a simulated obstacle course", poster="poster-sphere.webp", cap="A replay of my MATLAB simulation. The orange weight moves forward to roll the shell. The path turns orange when the robot is in the air. Drag to look around.",
  nums=[("60 of 60","random terrains crossed, against 80% for rolling alone"),("11.5°","steepest slope it can roll, derived and then confirmed"),("47%","of full hop energy used, by sizing each hop to the obstacle")],
  steps=[("Roll","Moving the inner weight forward creates the torque that rolls the shell. That sets a hard limit on slope.","sphere-slope.webp","Simulation plots of the robot climbing ramps of increasing steepness","fit"),
         ("Hop","The same weight is thrown upward to lift the robot. The controller times each hop so its highest point lands over the obstacle.","sphere-mixed.webp","Simulation plots of hops along a mixed obstacle course","fit"),
         ("Compare","The same 60 random terrains, three strategies: roll only, always hop at full power, or size the hop.","sphere-montecarlo.webp","Bar charts comparing three controllers over 60 terrains","fit")],
  ideas=[("Hybrid dynamics","Modeled rolling and flight as two modes, linked by takeoff and landing events."),("Lagrangian mechanics","Derived the rolling equation and the slope limit in closed form."),("Event-based control","Looked ahead at the terrain, then chose to roll, hop, or back up and retry."),("Monte Carlo testing","Tested against random terrains instead of a few hand-picked ones.")],
  note="All results are from simulation.",links=[]),
 dict(id="earth-air-heat-exchanger", t="Earth-air heat exchanger", w="w7", cover="cover-eahx.webp", calt="3D model of a blower pushing warm air through a buried pipe, which arrives cool at a small room",
  one="We buried a pipe, built a small concrete room beside it, and measured how much cooling the soil gives for free.",
  card="A buried pipe cools a room using the steady temperature of the soil.", key="Up to 7.3 °C cooler air · peer-reviewed paper", tags=["Thermal modeling","Instrumentation","Simulink"],
  facts=[("When","2024 to 2025"),("Where","Shiv Nadar University, final-year project"),("Team","2 people, with Arpit Patel"),("My part","MATLAB/Simulink thermal model and data analysis")],
  lead=("eahx-trench.webp","15 ft of PVC pipe going in 6 ft below ground"),
  nums=[("7.3 °C","largest drop in air temperature through the pipe"),("r = 0.84 to 0.89","correlation between the model and three days of measurements"),("480 W","average cooling load saved, calculated for a 12 ft room")],
  stepsh="Build, measure, compare",
  steps=[("Build","A 4 × 4 × 4 ft concrete room, fed by a 550 W blower through the buried pipe.","eahx-site.webp","The finished concrete test room with pipe inlets",""),
         ("Measure","Thermocouples on the walls and in the air, all recorded by a data logger.","eahx-logger.webp","Data logger wired to thermocouples",""),
         ("Check airflow","An anemometer gave the air speed, which the model needs as an input.","eahx-airflow.webp","Digital anemometer measuring airflow","")],
  plots=[("eahx-validation.webp","Outlet air temperature on 22 March, measured and modeled","Measured and modeled outlet temperature, 22 March test"),("eahx-load.webp","Hourly cooling load saved for a 12 ft room","Bar chart of hourly cooling load reduction")],
  ideas=[("Heat transfer","Wrote the energy balance for walls, air and soil, with convection in the pipe."),("Transient simulation","Solved room temperature hour by hour in MATLAB and Simulink."),("Data acquisition","Logged wall and air temperatures through full test days."),("Model validation","Used correlation and percent error to judge the model against measurements.")],
  links=[("Read the paper","https://doi.org/10.1002/ep.70606")]),
 dict(id="bladed-disk", t="Minimum-weight bladed disk", w="w5", cover="disk-model.webp", calt="CAD model of a 24-blade disk",
  one="Design the lightest aluminum disk with 24 blades that is still safe at 4,500 rpm.",
  card="The lightest 24-blade aluminum disk that is still safe at 4,500 rpm.", key="Safety factor 2.3, with 2.0 required", tags=["ANSYS","FEA","Optimization"],
  facts=[("When","Spring 2026"),("Where","Illinois Tech, Advanced CAD/CAM"),("Team","2 people"),("My part","The full design and analysis")],
  lead=("disk-model.webp","The full disk, 48 inches across the blade tips","fit"),
  nums=[("2.3","safety factor on yield, with 2.0 required"),("0.0098 in","blade tip growth, with 0.015 in allowed"),("146 Hz","first natural frequency while spinning")],
  steps=[("Model one slice","All 24 sectors are identical, so one is enough. That leaves room for a finer mesh.","disk-mesh.webp","Finite element mesh of one blade sector","fit"),
         ("Find the stress","Peak stress at full speed is 15,113 psi. The aluminum yields at 35,000 psi.","disk-stress.webp","Von Mises stress plot of one sector at 4,500 rpm","fit"),
         ("Check the tip","Spinning stretches the blades outward. The tips may move no more than 0.015 in.","disk-deflection.webp","Radial deformation plot at 4,500 rpm","fit")],
  ideas=[("Cyclic symmetry","Solved 1/24 of the disk and got the answer for all of it."),("Prestressed modal analysis","Found natural frequencies with the stiffening caused by spin included."),("Design optimization","Reduced weight while keeping both the stress and stretch limits."),("Failure criteria","Compared peak von Mises stress with the yield strength of the aluminum.")],links=[]),
 dict(id="crazyflie", t="Crazyflie quadrotor control", w="", cover="cover-drone.webp", calt="3D model of a small quadrotor beside its flight path",
  one="A full nonlinear model of a palm-size drone, and a controller that holds its height even when something keeps pushing it down.",
  card="Keeps a palm-size drone at its target height while it is pushed down.", key="Height error of 0.02 mm, against 61 mm without integral action", tags=["Nonlinear dynamics","Pole placement","Python"],
  facts=[("When","Fall 2026"),("Where","Illinois Tech, Modern Control"),("My part","Everything, individual project")],
  scene="drone", label="3D replay of the quadrotor flying to a target and resisting a constant downward push", poster="poster-drone.webp", cap="A replay of my simulation. After 10 seconds a steady push equal to 5% of the drone's weight begins. The red drone has no integral action, so it sinks and stays low. Drag to look around.",
  nums=[("0.02 mm","height error left under a constant push"),("61 mm","error without integral action"),("1,625 of 1,681","starting states recover on the nonlinear model, with ideal motors")],
  steps=[("Model the rotors","Four rotor speeds become one thrust and three moments.","drone-rotors.webp","Top view of the rotor layout and spin directions","fit"),
         ("Add the physics","Newton-Euler equations give 12 states: position, velocity, attitude and rates.","drone-loads.webp","Diagram of rotor loads on the drone body","fit"),
         ("Test the limits","Each square is a starting tilt and spin. Blue ones recover, red ones don't.","drone-roa.webp","Grid of starting states that recover or fail","fit")],
  ideas=[("Rigid-body dynamics","Derived the equations of motion with Euler angles."),("Control allocation","Mapped thrust and moment commands back to four rotor commands."),("Pole placement","Placed the closed-loop poles to set how fast each axis responds."),("Integral action","Added memory of past error so a constant push leaves no lasting offset."),("Lyapunov stability","Proved that the closed loop settles.")],
  note="All results are from simulation.",links=[]),
 dict(id="cobot-arm", t="Six-joint cobot arm", w="", cover="cobot-cover.webp", calt="Multibody model of a six-joint robot arm", nopage=True,
  card="A six-joint collaborative arm built joint by joint in Simscape Multibody to check its axes and motion.", key="Six driven revolute joints, one subsystem each", tags=["Simscape Multibody","Kinematics"]),
]
MORE = [("ballplate.webp","Diagram of a ball on a plate with two servos and a camera","Ball-and-plate control","My Modern Control course project. PID, LQR and LQI compared on the same fixed plate, with a Luenberger observer.","Code and report","https://github.com/IITdevv/Stationary-Plate-ball-CONTROL"),
        ("optimization.webp","Histogram with two fitted curves","Optimization methods compared","Steepest descent, Newton, BFGS and conjugate gradient, written from scratch in Python. On the Rosenbrock test, Newton needed 5 steps and BFGS 35. Steepest descent was still going at 1,000.",None,None)]

CLIP = {"autonomous-car":"card-car","moving-ball-balancer":"card-platform","soft-gripper":"gripper-3","spherical-robot":"card-sphere","earth-air-heat-exchanger":"card-eahx","bladed-disk":"card-disk","crazyflie":"card-drone"}   # moving picture on the project card
FILM = {  # real footage on the project page: file, size, heading, text, description
 "autonomous-car":("car",480,848,"See the real car",["First the distance sensor swings to the side and back, carried by its small servo.","Then the car turns on the spot. It has no steering linkage, so it turns by driving its two front wheels differently."],"Small green car on a stone floor. Its sensor swings to the side and back, then the car turns on the spot"),
 "earth-air-heat-exchanger":("eahx-build",720,960,"Watch us build it",["From an empty field to the finished pipe: building the small room, digging the pit, cutting the PVC pipe and joining it underground."],"Photos of the build in order: empty field, small room, deep pit, cutting the pipe, laying and joining it"),
}
BRIEF = {  # what it is, what I did, what it showed: every line comes from the project report or resume
 "moving-ball-balancer":("When the carriage speeds up, the ball wants to stay behind and roll off. The camera sees only where the ball is, 50 times a second, not how fast it moves.","I modeled the machine, designed and compared PID, LQR, LQI and LQG controllers in MATLAB and Python, and sized real servos for the prototype.","Reacting is not enough. Tilting the tray just before the carriage moves cut the peak error from 40.3 to 5.3 mm."),
 "soft-gripper":("A stiff gripper needs to know the shape it is holding. Soft fingers can bend around a shape nobody told them about.","In a team of two, I did the finger and mold CAD, the 3D printing, the tendon routing and the Arduino code for the servo.","One motor and no sensors were enough to pick up crumpled paper, a small pouch and a watch."),
 "autonomous-car":("Build a small car that drives itself through a track nobody on the team had seen before demo day.","I designed the car, gave it a rubber-band suspension, and wrote the Python code that reads the sensor and steers.","It finished the track. It was also the first complete machine I made that ran on my command."),
 "spherical-robot":("A ball robot can roll quietly and cheaply, but steps and steep slopes stop it. Hopping clears them and costs more energy.","I derived the rolling equation and its slope limit, simulated rolling and flight in MATLAB, and wrote the controller that chooses between them.","Sizing each hop to the obstacle reached the goal on all 60 random terrains with 47% of the energy of full hops. Rolling alone managed 80%."),
 "earth-air-heat-exchanger":("Cooling a room takes a lot of electricity. A few feet down, soil stays cool all day, so air pushed through a buried pipe arrives cooler.","In a team of two, I led the MATLAB and Simulink thermal model and analyzed the measurements. We built the test rig together.","The air came out up to 7.3 °C cooler, and the model followed three days of measurements closely. The work became a journal paper."),
 "bladed-disk":("A spinning disk pulls itself apart from the inside. Make it as light as possible and still safe at 4,500 rpm.","I completed the full design and analysis in ANSYS: the geometry, the one-slice model, stress, tip growth and natural frequencies.","The final disk has a safety factor of 2.3 where 2.0 was required, and its blade tips grow less than a hundredth of an inch."),
 "crazyflie":("A palm-size drone is easy to push around. A steady push down leaves a simple controller flying too low forever.","I derived the 12-state model, proved the hover point is controllable, and designed the controller with integral action in MATLAB and Python.","Remembering past error is what removes the offset: 61 mm without it, 0.02 mm with it."),
}

def shell(title, desc, body, up="", page="", scripts=True, path=""):
    nav = up + "index.html" if up else ""
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title><meta name="description" content="{e(desc)}">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:image" content="{SITE}/assets/img/share.jpg"><meta property="og:url" content="{SITE}/{path}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1b262d"><link rel="icon" href="{up}assets/img/icon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..700&display=swap">
<link rel="stylesheet" href="{up}assets/css/site.css">
{IM % (up or "./")}
<script type="module" src="{up}assets/js/site.js"></script>{f'<script type="module" src="{up}assets/js/play.js"></script>' if "data-play-kind" in body else ""}
</head>
<body{f' class="{page}"' if page else ''}>
<a class="skip" href="#main">Skip to content</a>
<header class="bar"><div class="in"><a class="me" href="{nav or '#main'}"><svg class="servo" viewBox="0 0 44 30" aria-hidden="true"><path d="M5 25a17 17 0 0 1 34 0" class="track"/><path d="M5 25a17 17 0 0 1 34 0" class="fill" pathLength="180"/><g class="horn"><path d="M22 25H7"/></g><circle cx="22" cy="25" r="4.5"/></svg>Devarshi Patel</a><nav aria-label="Main"><a href="{nav}#work">Projects</a><a href="{nav}#skills">Skills</a><a href="{nav}#internship">Internship</a><a href="{nav}#about">About</a><a href="#contact">Contact</a></nav>{f'<a class="btn" href="{up}{RESUME}">Resume</a>' if (R/RESUME).exists() else ''}</div></header>
<main id="main">
{body}
</main>
<footer class="end" id="contact"><div class="in"><div><h2>Let's build something that works</h2><p>I graduate in May 2027 and want to work in robotics, controls, or mechatronics and product design. I live in Chicago.</p></div><ul><li><a href="mailto:{MAIL}">{MAIL}</a></li><li><a href="{LI}">LinkedIn</a></li><li><a href="{GH}">GitHub</a></li></ul></div></footer>
</body>
</html>
'''
def stage(kind, label, poster, up="", nudge=False, extra=""):
    b = '<button type="button" data-nudge>Nudge the ball</button>' if nudge else ''
    return f'<div class="stage" data-scene="{kind}" data-label="{e(label)}"><img class="poster" src="{up}assets/img/{poster}" alt="{e(label)}">{extra}<div class="hud">{b}<button type="button" data-play>Pause</button><output data-readout></output></div></div>'

def card(p):
    v = CLIP.get(p["id"]); mov = f'<video data-loop muted loop playsinline preload="none" tabindex="-1" aria-hidden="true" src="assets/video/{v}.mp4"></video>' if v else ""
    inner = f'<div class="pic">{img(p["cover"], p["calt"])}{mov}</div><div class="txt"><h3>{e(p["t"])}</h3><p>{e(p["card"])}</p><p class="key">{e(p["key"])}</p><div class="tags">{"".join(f"<span>{e(t)}</span>" for t in p["tags"])}</div></div>'
    c = ("card " + p["w"]).strip()
    return f'<div class="{c}">{inner}</div>' if p.get("nopage") else f'<a class="{c}" href="work/{p["id"]}.html">{inner}</a>'

BENCH = [  # every project gets the same amount of bench; x, z = position on the bench
 ("autonomous-car","Autonomous car","The first machine that ran on my command",-3,1.2,-.5),("soft-gripper","Soft gripper","One servo, three fingers, odd shapes",-1.62,1.6,.2),("spherical-robot","Spherical robot","Rolls where it can, hops where it can't",-0.25,1.15,0),("bladed-disk","Bladed disk","As light as it can be at 4,500 rpm",1.1,1.6,-.25),("crazyflie","Crazyflie drone","Holds its height while being pushed down",2.45,1.15,.4),("earth-air-heat-exchanger","Heat exchanger","Cools a room with nothing but soil",3.8,1.55,-.25),("moving-ball-balancer","Ball balancer","Keeps a ball centered on a moving tray",5.15,1.1,-.3)]

def hero():
    import json
    data = [dict(id=i,t=t,d=d,x=x,z=z,r=r,href=f"work/{i}.html") for i,t,d,x,z,r in BENCH]
    names = "".join(f'<li><a href="work/{i}.html" data-mini="{i}">{e(t)}</a></li>' for i,t,*_ in BENCH)
    return f'''<div class="first" id="bench"><picture class="hall"><img src="assets/img/hall.webp" alt="" width="2000" height="1250" fetchpriority="high"></picture>
<canvas role="img" aria-label="A glass workbench with small models of seven projects. A robot arm follows your cursor, picks up projects and can catch a butterfly in a net. A glass screen shows its controller."></canvas>
<div class="hi"><p class="hey">Hello, I'm</p><h1>Devarshi Patel</h1><p class="lead">I build machines that sense, think and move.</p><div class="go"><a class="btn" href="#work">See my projects</a><a class="btn line" href="#about">My story</a></div></div>
<div class="tag" aria-hidden="true"><b></b><span></span><i><span class="m">Click</span><span class="t">Tap it again</span> to open the project</i></div>
<ul class="plates" aria-label="Projects on the bench">{names}</ul>
<div class="tune" role="group" aria-label="Tune how the robot arm moves"><button type="button" data-tune="calm" aria-pressed="false">Calm</button><button type="button" data-tune="quick" aria-pressed="true">Quick</button><button type="button" data-tune="bouncy" aria-pressed="false">Bouncy</button></div>
<div class="pick"><p><span class="m">Pick a project, catch the butterfly, or change how the arm moves.</span><span class="t">Tap a project, the butterfly, or change how the arm moves.</span> <b data-score hidden></b></p></div>
<script type="application/json" id="bench-data">{json.dumps(data)}</script></div>'''

N = {p["id"]: p["t"] for p in P} | {"siemens":"Siemens Energy internship","ball-plate":"Ball-and-plate control","optimization":"Optimization methods"}
SKILLS = [  # group, line, [(skill, sentence, projects that used it)]
 ("Sense","Find out what is really happening",[
  ("Ultrasonic sensing","One sensor on a small servo looks left and right, so the car can find the open way.",["autonomous-car"]),
  ("Thermocouples and data logging","Recorded wall and air temperatures through full test days.",["earth-air-heat-exchanger"]),
  ("Kalman filters","Work out the ball's speed from noisy camera positions.",["moving-ball-balancer"]),
  ("Observers","Estimate what no sensor measures, from a model and the measurements.",["ball-plate","moving-ball-balancer"]),
  ("Model validation","Compared the model with measurements, hour by hour.",["earth-air-heat-exchanger"])]),
 ("Think","Decide what to do about it",[
  ("PID","The starting point I compared LQR and LQI against.",["ball-plate","moving-ball-balancer"]),
  ("LQR and LQG","Trade ball error against tilt effort, with the servo delay included.",["moving-ball-balancer","ball-plate"]),
  ("Pole placement","Set how fast each axis of the drone responds.",["crazyflie"]),
  ("Event-based control","Look at the ground ahead, then roll, hop, or back up and try again.",["spherical-robot"]),
  ("MATLAB and Simulink","Modeling and simulation in most of my projects.",["moving-ball-balancer","spherical-robot","earth-air-heat-exchanger","crazyflie","ball-plate"]),
  ("Python","Robot code on the car, and simulation and analysis elsewhere.",["autonomous-car","moving-ball-balancer","crazyflie","optimization"]),
  ("Optimization","Make it lighter, or find the minimum in fewer steps, without breaking the limits.",["bladed-disk","optimization"])]),
 ("Move","Turn the decision into motion",[
  ("Servos","Sweep a sensor, pull tendons, tilt a tray.",["autonomous-car","soft-gripper","moving-ball-balancer"]),
  ("DC motors","Steer with two motor speeds and no steering linkage.",["autonomous-car"]),
  ("Raspberry Pi Pico","Reads the sensor, decides and drives the motors in one loop.",["autonomous-car"]),
  ("Arduino","Runs the servo that closes the hand.",["soft-gripper"]),
  ("Actuator sizing","Turn simulated loads into the torque and speed a real servo must have.",["moving-ball-balancer"]),
  ("Tendon drive","One cord per finger turns servo rotation into curl.",["soft-gripper"])]),
 ("Make","Build it, test it, measure it",[
  ("CAD","Fingers and molds, a car body, a 24-blade disk.",["soft-gripper","autonomous-car","bladed-disk"]),
  ("3D printing","Printed the finger segments, the center piece and the mold.",["soft-gripper"]),
  ("ANSYS and FEA","Stress, stretch and natural frequencies of one slice that stands for the whole disk.",["bladed-disk"]),
  ("Rig building","A deep trench, a pipe, a concrete room and a blower.",["earth-air-heat-exchanger"]),
  ("Time study","Timed jobs at each workstation to help plan labor hours.",["siemens"]),
  ("Material flow mapping","Followed parts between stations to see where they wait.",["siemens"])])]

def skills():
    import json, re
    key = lambda n: re.sub(r"[^a-z0-9]+","-",n.lower()).strip("-"); data = {key(n):dict(n=n+".",d=d,p=ps) for _,_,L in SKILLS for n,d,ps in L}
    cols = "".join(f'<div class="col"><h3>{g}</h3><p>{e(l)}</p><div class="keys">{"".join(f"<button type={chr(34)}button{chr(34)} aria-pressed={chr(34)}false{chr(34)} data-skill={chr(34)}{key(n)}{chr(34)}>{e(n)}</button>" for n,_,_ in L)}</div></div>' for g,l,L in SKILLS)
    href = {p["id"]: f'work/{p["id"]}.html' for p in P if not p.get("nopage")} | {"siemens":"#internship","ball-plate":MORE[0][5],"optimization":None}
    used = [k for k in N if k != "cobot-arm"]; chips = "".join(f'<li><a data-used="{k}" href="{href[k]}">{e(N[k])}</a></li>' if href[k] else f'<li><span data-used="{k}">{e(N[k])}</span></li>' for k in used)
    return f"""<section id="skills"><div class="in"><div class="top"><h2>Skills and tools</h2><p>Every machine I build does the same three things. Pick a skill to see where I used it.</p></div>
<div data-play-kind="skills"><div class="cols">{cols}</div><div class="pane used"><p data-say aria-live="polite"><b>Nothing picked yet.</b> Choose any skill above and the projects that used it light up here.</p><ul>{chips}</ul></div>
<script type="application/json">{json.dumps(data)}</script></div><p class="also">Also in my toolbox: SolidWorks, Abaqus, Simscape Multibody, Raspberry Pi Pico, Git, LaTeX.</p></div></section>"""

def bars():  # job-time picture: hours per workstation against one shift, numbers are only for the drawing
    H = [66,92,124,78,104]; X = [40,112,184,256,328]; out = ""
    for k,(h,x) in enumerate(zip(H,X)):
        base = min(h,100); out += f'<rect x="{x}" y="{150-base}" width="44" height="{base}" rx="6" fill="rgba(191,230,232,.75)"/>' + (f'<rect x="{x}" y="{150-h-3}" width="44" height="{h-100}" rx="4" fill="#ffb057"/>' if h>100 else "") + f'<text x="{x+22}" y="172">{k+1}</text>'
    return f'<svg class="draw" viewBox="0 0 440 190" role="img" aria-label="Drawing: bars show the job hours at five workstations. Two bars rise above the line for one shift, which means overtime."><path d="M20 150H420" stroke="rgba(255,255,255,.3)" stroke-width="2"/>{out}<path d="M20 50H420" stroke="#fff" stroke-width="2" stroke-dasharray="7 7"/><text x="20" y="40" class="e">one shift</text><text x="206" y="14" class="o">overtime</text></svg>'

def internship():
    steps = [("Casing","Steel parts are welded, machined to size and checked for hidden flaws."),("Hydro test","The casing is sealed, filled with water and held under pressure to look for leaks."),("Blue matching","Blue dye on one face marks the high spots on the other. They are scraped until both faces touch."),("Assembly","The blades, the rotor and the fixed parts come together and are aligned."),("Balancing","The rotor spins in a vacuum tunnel, slowly first and then fast, until it runs smoothly.")]
    li = "".join(f"<li><b>{a}</b><span>{b}</span></li>" for a,b in steps)
    return f"""<section id="internship"><div class="in"><div class="top"><h2>Inside a turbine factory</h2><p>Manufacturing and industrial engineering intern at Siemens Energy in Vadodara, India, May to June 2024.</p></div>
<p class="wide">The factory builds steam turbines. I joined the production floor, and my own work came down to one question: where does the time go?</p>
<h3 class="sub">What I did</h3>
<div class="duo"><article class="pane"><h4>Timed the work</h4><p>With the floor manager, I studied how long jobs take at each workstation. The times help plan labor hours and overtime, and show which urgent job should go first.</p>{bars()}<p class="cap">Bars above the line need overtime. My own drawing, not plant data.</p></article>
<article class="pane" data-play-kind="flow"><h4>Mapped how parts move</h4><p>I followed parts from machining to inspection, assembly and test to find where they wait, and how to cut that waiting.</p><div class="pickrow" role="group" aria-label="How parts are sent through the stations"><button type="button" data-mode="batch" aria-pressed="true">Send in batches</button><button type="button" data-mode="one" aria-pressed="false">Send one by one</button></div><canvas role="img" aria-label="Animation of parts moving through machining, inspection, assembly and test. Waiting parts are amber."></canvas><output></output><p class="cap">Amber parts are waiting. A small simulation I made for this page, not plant data.</p></article></div>
<h3 class="sub">What I watched and supported</h3>
<ol class="route">{li}</ol>
<article class="pane rot" data-play-kind="rotor"><div><h4>Try it: balance a rotor</h4><p>If one side of a rotor is heavier, it shakes, and at high speed that is dangerous. The fix is a small weight in the right place. Drag the amber weight around the rotor, then set how heavy it is.</p><label>Position <input type="range" data-angle min="0" max="359" step="1"></label><label>Weight <input type="range" data-mass min="0" max="100" step="1" value="0"></label><div class="pickrow"><button type="button" data-again>New rotor</button></div><output aria-live="polite"></output></div><canvas role="img" aria-label="A bladed rotor shaking because one side is too heavy, with a vibration trace beside it"></canvas></article></div></section>"""

def home():
    more = "".join(f'<div class="row">{img(i,a)}<div><h3>{e(t)}</h3><p>{e(d)}</p></div>{f"<a href={chr(34)}{u}{chr(34)}>{e(l)}</a>" if u else ""}</div>' for i,a,t,d,l,u in MORE)
    return shell("Devarshi Patel, mechatronics engineer", "Robotics, control and mechanical design projects by Devarshi Patel: a moving ball balancer, a hopping spherical robot, a soft gripper and more.", f'''{hero()}
<section id="work"><div class="in"><div class="top"><h2>Projects</h2><p>Some I built by hand, some live in simulation. Each page shows what it does, how it works and which ideas it uses.</p></div>
<div class="grid">{"".join(card(p) for p in P)}</div><div class="more">{more}</div></div></section>
{skills()}
{internship()}
<section id="about"><div class="in about">{img("devarshi.webp","Devarshi Patel",cls="face")}<div><h2>My story</h2>
<p class="intro">What drives me is solving real problems.</p>
<p>The project I am proudest of is a small autonomous car. It was my first time making a complete model that could run on my command. It made me believe that I could work with robots and machines for my future.</p>
<p>I have also helped build a soft robotic hand and a test rig with a pipe buried underground. Now I teach machines to behave in simulation first: a moving ball balancer, a hopping robot and a drone.</p>
<p>What I want robots to solve is better factories: faster, safer and less wasteful. My own work at Siemens Energy was already about that: timing jobs and mapping how parts move through the plant.</p>
<div class="want"><h3>What I want to do next</h3><ul><li>Robotics engineer</li><li>Controls engineer</li><li>Mechatronics or product design</li></ul><p>Full time, from May 2027.</p></div></div></div></section>
<section class="tight"><div class="in"><h2 class="sub2">Education and publication</h2>
<div class="entry"><span class="when">2025 to May 2027</span><div><h3>M.S. Autonomous Systems and Robotics, Illinois Institute of Technology</h3><p>GPA 3.5 / 4.0. Modern control, legged locomotion, advanced dynamics, CAD/CAM, optimization.</p></div></div>
<div class="entry"><span class="when">2021 to 2025</span><div><h3>B.Tech Mechanical Engineering, Shiv Nadar University</h3><p>Specialized in robotics and industrial automation. CGPA 7.95 / 10. Head of steering and suspension on the Baja EV team, and head of body design for the robotics club&#x27;s rescue drone (stress analysis and 3D printing).</p></div></div>
<div class="entry"><span class="when">Published 2026</span><div><h3><a href="https://doi.org/10.1002/ep.70606">Experimental analysis of earth air heat exchanger for space cooling</a></h3><p>A. Patel, <b>D. Patel</b>, H. Sinhmar, S. Tiwari, R. K. Mishra, R. Sahdev. Environmental Progress &amp; Sustainable Energy.</p></div></div>
</div></section>''')

def film(i, up):
    if i not in FILM: return ""
    f,w,h,t,ps,a = FILM[i]
    return f'''<section><div class="in"><div class="pane film"><video data-loop muted loop playsinline controls preload="none" width="{w}" height="{h}" poster="{up}assets/video/{f}.jpg" src="{up}assets/video/{f}.mp4" aria-label="{e(a)}"></video><div><h2>{e(t)}</h2>{"".join(f"<p>{e(x)}</p>" for x in ps)}</div></div></div></section>'''
CAR = """<section><div class="in"><h2>Try it: how the car finds its way</h2><article class="pane carsim" data-play-kind="car"><p>One distance sensor swings from side to side. The car turns toward the side with more room. Click to add an obstacle, or click one to remove it.</p><canvas role="img" aria-label="Top view of a small car steering itself around obstacles with a swinging distance sensor"></canvas><div class="pickrow"><button type="button" data-clear>Start again</button><output aria-live="off"></output></div><p class="cap">A small simulation of the idea, written for this page. It is not the code from the real car.</p></article></div></section>"""
def project(i):
    ps = [p for p in P if not p.get("nopage")]; p = ps[i]; up = "../"; nx, pv = ps[(i+1) % len(ps)], ps[i-1]
    b = BRIEF[p["id"]]; facts = "".join(f"<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>" for a,b in p["facts"])
    if p.get("scene"): vis = stage(p["scene"], p["label"], p["poster"], up, p["scene"]=="platform") + f'<p class="cap">{e(p["cap"])}</p>'
    else: l = p["lead"]; vis = f'<figure>{img(l[0], l[1], up, False, "lead-img")}<figcaption class="cap">{e(l[1])}</figcaption></figure>'
    if p.get("clips"): vis = '<div class="clips">' + "".join(f'<video data-loop muted loop playsinline preload="none" poster="{up}assets/video/gripper-{n}.jpg" src="{up}assets/video/gripper-{n}.mp4" aria-label="{a}"></video>' for n,a in [(1,"Gripper closing on a desk"),(2,"Gripper picking up a small pouch"),(3,"Gripper picking up a watch"),(4,"Gripper dropping crumpled paper into a desk bin")]) + '</div><p class="cap">Closing empty, then picking up a pouch, a watch and crumpled paper, which it drops in the bin.</p>'
    nums = "".join(f"<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>" for a,b in p["nums"])
    st = "".join(f'<div class="step">{f"<div class={chr(34)}fig {f}{chr(34)}>{img(im,al,up)}</div>" if im else ""}<div class="b"><h3>{e(t)}</h3><p>{e(d)}</p></div></div>' for t,d,im,al,f in p["steps"])
    plots = f'<section><div class="in"><h2>What the data says</h2><div class="pair">' + "".join(f'<figure><div class="plot">{img(a,c,up)}</div><figcaption class="cap">{e(b)}</figcaption></figure>' for a,b,c in p["plots"]) + '</div></div></section>' if p.get("plots") else ""
    ideas = "".join(f"<dt>{e(a)}</dt><dd>{e(b)}</dd>" for a,b in p["ideas"])
    note = f'<p class="note">{e(p["note"])}</p>' if p.get("note") else ""
    links = '<div class="links">' + "".join(f'<a class="btn{"" if k==0 else " line"}" href="{u}">{e(t)}</a>' for k,(t,u) in enumerate(p["links"])) + "</div>" if p["links"] else ""
    return shell(f'{p["t"]} | Devarshi Patel', p["one"], f'''<div class="in"><div class="head"><a class="back" href="../index.html#work">All projects</a><h1>{e(p["t"])}</h1><p class="one">{e(p["one"])}</p><dl class="facts">{facts}</dl></div>{vis}<dl class="nums">{nums}</dl></div>
<section><div class="in"><h2 class="sr">In short</h2><div class="brief"><div class="pane"><h3>The problem</h3><p>{e(b[0])}</p></div><div class="pane"><h3>What I did</h3><p>{e(b[1])}</p></div><div class="pane"><h3>What it showed</h3><p>{e(b[2])}</p></div></div></div></section>{film(p["id"], up)}{CAR if p["id"]=="autonomous-car" else ""}
<section><div class="in"><h2>{e(p.get("stepsh","How it works"))}</h2><div class="steps{" four" if len(p["steps"])==4 else ""}">{st}</div></div></section>{plots}
<section><div class="in"><h2>Skills I used</h2><dl class="ideas">{ideas}</dl>{note}{links}<nav class="next" aria-label="More projects"><a href="{pv["id"]}.html">Previous: {e(pv["t"])}</a><a href="{nx["id"]}.html">Next: {e(nx["t"])}</a></nav></div></section>''', up, "page", path=f'work/{p["id"]}.html')

(R/"work").mkdir(exist_ok=True); (R/"index.html").write_text(home())
n = [p for p in P if not p.get("nopage")]
for i,p in enumerate(n): (R/"work"/f'{p["id"]}.html').write_text(project(i))
print("built index.html and", len(n), "project pages")
