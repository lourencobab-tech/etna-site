
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  Activity, ArrowDown, ArrowUpRight, BookOpen, Flame,
  Globe2, Menu, Mountain, Play, RotateCcw, ShieldCheck,
  X, MapPin, Thermometer, Waves, Leaf, AlertTriangle,
  Microscope
} from "lucide-react";

const images = {
  hero: "https://commons.wikimedia.org/wiki/Special:FilePath/Panorama_of_Mount_Etna.jpg",
  location: "https://commons.wikimedia.org/wiki/Special:FilePath/Etna_Valle_del_Bove_View.jpg",
  primary: "https://commons.wikimedia.org/wiki/Special:FilePath/Mount_Etna_erupting_2002.jpg",
  explosive: "https://commons.wikimedia.org/wiki/Special:FilePath/Ash_Plume_from_Mount_Etna.jpg",
  residual: "https://commons.wikimedia.org/wiki/Special:FilePath/Etna-Fumeroles_%281%29.jpg"
};

const sections = [
  ["inicio", "Início"],
  ["localizacao", "Localização"],
  ["historia", "História"],
  ["primaria", "Atividade primária"],
  ["residual", "Atividade residual"],
  ["impactos", "Impactos"],
  ["prevencao", "Prevenção"],
  ["curiosidades", "Curiosidades"],
  ["simulacao", "Modelo 3D"],
  ["atividades", "Atividades"],
  ["fontes", "Fontes"]
];

const sources = [
  {
    name: "INGV — Osservatorio Etneo",
    description: "Monitorização científica, comunicados e informação sobre o vulcão.",
    url: "https://www.ct.ingv.it/"
  },
  {
    name: "INGV — Erupções históricas",
    description: "Base de dados sobre a atividade eruptiva histórica do Etna.",
    url: "https://www.ct.ingv.it/index.php/risorse-e-servizi/database-of-etna-s-historical-eruptions"
  },
  {
    name: "Smithsonian — Global Volcanism Program",
    description: "Dados científicos, cronologia e relatórios de atividade vulcânica.",
    url: "https://volcano.si.edu/volcano.cfm?vn=211060"
  },
  {
    name: "Proteção Civil Italiana",
    description: "Informação sobre riscos vulcânicos e medidas de proteção.",
    url: "https://www.protezionecivile.gov.it/"
  },
  {
    name: "UNESCO — Mount Etna",
    description: "Enquadramento geológico e importância patrimonial do Etna.",
    url: "https://whc.unesco.org/en/list/1427/"
  },
  {
    name: "Wikimedia Commons — Fotografias do Etna",
    description: "Fotografias reais utilizadas no site. Consultar autores e licenças.",
    url: "https://commons.wikimedia.org/wiki/Category:Mount_Etna"
  }
];

function SectionTitle({ number, eyebrow, title, description }) {
  return (
    <div className="section-heading">
      <span className="eyebrow">{number} / {eyebrow}</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}

function InfoCard({ icon: Icon, title, children }) {
  return (
    <article className="info-card">
      <Icon className="info-icon" />
      <h3>{title}</h3>
      <p>{children}</p>
    </article>
  );
}

function PhotoCard({ src, alt, caption }) {
  return (
    <div className="image-card">
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={(event) => {
          event.currentTarget.style.display = "none";
        }}
      />
      <div className="image-caption">{caption}</div>
    </div>
  );
}

/* =========================================================
   MODELO 3D DO ETNA — VERSÃO CORRIGIDA
   ========================================================= */

function VolcanoScene() {
  const mountRef = useRef(null);
  const [erupting, setErupting] = useState(false);
  const [cutaway, setCutaway] = useState(false);
  const [eruptionType, setEruptionType] = useState("efusiva");
  const [error, setError] = useState(false);

  useEffect(() => {
    const host = mountRef.current;
    if (!host) return;

    let renderer;
    let animationFrame;
    let resizeObserver;

    try {
      const scene = new THREE.Scene();
      scene.background = new THREE.Color("#151316");

      const camera = new THREE.PerspectiveCamera(
        42,
        Math.max(host.clientWidth, 300) /
          Math.max(host.clientHeight, 300),
        0.1,
        100
      );

      camera.position.set(0, 3.2, 8.8);
      camera.lookAt(0, 1.1, 0);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false
      });

      renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 2)
      );

      renderer.setSize(
        Math.max(host.clientWidth, 300),
        Math.max(host.clientHeight, 300)
      );

      host.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0xffffff, 1.35));

      const sunlight = new THREE.DirectionalLight(
        0xffc28a,
        2.2
      );
      sunlight.position.set(4, 7, 5);
      scene.add(sunlight);

      const volcano = new THREE.Group();
      scene.add(volcano);

      // Base do terreno
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(3.2, 3.45, 0.28, 72),
        new THREE.MeshStandardMaterial({
          color: "#292326",
          roughness: 1
        })
      );

      base.position.y = -0.3;
      volcano.add(base);

      // Cone exterior
      const fullCone = new THREE.Mesh(
        new THREE.ConeGeometry(2.35, 3.5, 96, 32),
        new THREE.MeshStandardMaterial({
          color: "#55423b",
          roughness: 1,
          flatShading: true
        })
      );

      fullCone.position.y = 1.45;
      volcano.add(fullCone);

      // Cone em corte
      const cutCone = new THREE.Mesh(
        new THREE.ConeGeometry(
          2.35, 3.5, 96, 32, false,
          Math.PI * 0.12,
          Math.PI * 1.05
        ),
        new THREE.MeshStandardMaterial({
          color: "#705044",
          roughness: 1,
          side: THREE.DoubleSide,
          flatShading: true
        })
      );

      cutCone.position.y = 1.45;
      cutCone.visible = false;
      volcano.add(cutCone);

      // Cratera
      const crater = new THREE.Mesh(
        new THREE.CylinderGeometry(
          0.57, 0.34, 0.18, 48, 1, true
        ),
        new THREE.MeshStandardMaterial({
          color: "#211719",
          side: THREE.DoubleSide
        })
      );

      crater.position.y = 3.12;
      volcano.add(crater);

      const craterGlow = new THREE.Mesh(
        new THREE.CircleGeometry(0.35, 48),
        new THREE.MeshBasicMaterial({
          color: "#ff572b",
          side: THREE.DoubleSide
        })
      );

      craterGlow.rotation.x = -Math.PI / 2;
      craterGlow.position.y = 3.08;
      volcano.add(craterGlow);

      // Câmara magmática
      const chamber = new THREE.Mesh(
        new THREE.SphereGeometry(0.7, 40, 28),
        new THREE.MeshStandardMaterial({
          color: "#f04b20",
          emissive: "#a82b0c",
          emissiveIntensity: 1.5,
          roughness: 0.35
        })
      );

      chamber.position.set(0, -0.05, 0);
      chamber.visible = false;
      volcano.add(chamber);

      // Conduta principal
      const pipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.17, 0.23, 2.65, 24),
        new THREE.MeshStandardMaterial({
          color: "#ed5529",
          emissive: "#9b270d",
          emissiveIntensity: 1.3
        })
      );

      pipe.position.set(0, 1.25, 0);
      pipe.visible = false;
      volcano.add(pipe);

      // Ramificação lateral
      const branchCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.35, 0),
        new THREE.Vector3(0.35, 0.55, 0),
        new THREE.Vector3(0.65, 0.85, 0),
        new THREE.Vector3(0.95, 1.05, 0)
      ]);

      const branch = new THREE.Mesh(
        new THREE.TubeGeometry(
          branchCurve, 24, 0.09, 12, false
        ),
        new THREE.MeshStandardMaterial({
          color: "#ff682d",
          emissive: "#9b270d",
          emissiveIntensity: 1.4
        })
      );

      branch.visible = false;
      volcano.add(branch);

      const sideVent = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 20, 16),
        new THREE.MeshBasicMaterial({
          color: "#ff5a24"
        })
      );

      sideVent.position.set(0.95, 1.05, 0);
      sideVent.visible = false;
      volcano.add(sideVent);

      // ESCOADA EFUSIVA NA SUPERFÍCIE EXTERIOR
      const lavaPoints = [
        new THREE.Vector3(0.15, 2.95, 0.42),
        new THREE.Vector3(0.30, 2.45, 0.92),
        new THREE.Vector3(0.48, 1.95, 1.30),
        new THREE.Vector3(0.68, 1.48, 1.55),
        new THREE.Vector3(0.92, 0.95, 1.70),
        new THREE.Vector3(1.12, 0.48, 1.78),
        new THREE.Vector3(1.42, 0.02, 1.72),
        new THREE.Vector3(1.78, -0.19, 1.50),
        new THREE.Vector3(2.10, -0.24, 1.25)
      ];

      const lavaCurve = new THREE.CatmullRomCurve3(
        lavaPoints
      );

      const lavaMaterial = new THREE.MeshStandardMaterial({
        color: "#ff4818",
        emissive: "#ff2600",
        emissiveIntensity: 3,
        roughness: 0.35
      });

      const lavaFlow = new THREE.Mesh(
        new THREE.TubeGeometry(
          lavaCurve, 100, 0.15, 16, false
        ),
        lavaMaterial
      );

      lavaFlow.visible = false;
      volcano.add(lavaFlow);

      // Núcleo luminoso da lava
      const innerLava = new THREE.Mesh(
        new THREE.TubeGeometry(
          lavaCurve, 100, 0.065, 12, false
        ),
        new THREE.MeshBasicMaterial({
          color: "#ffc06b"
        })
      );

      innerLava.visible = false;
      volcano.add(innerLava);

      // Lava no topo
      const summitFlow = new THREE.Mesh(
        new THREE.TorusGeometry(0.38, 0.07, 12, 48),
        new THREE.MeshBasicMaterial({
          color: "#ff642b"
        })
      );

      summitFlow.rotation.x = Math.PI / 2;
      summitFlow.position.y = 3.04;
      summitFlow.visible = false;
      volcano.add(summitFlow);

      // Partículas da lava
      const lavaParticles = new THREE.Group();
      scene.add(lavaParticles);

      const lavaParticleMaterials = [
        new THREE.MeshBasicMaterial({ color: "#ff9a3c" }),
        new THREE.MeshBasicMaterial({ color: "#ffd08a" }),
        new THREE.MeshBasicMaterial({ color: "#ff572b" })
      ];

      for (let i = 0; i < 45; i++) {
        const particle = new THREE.Mesh(
          new THREE.SphereGeometry(0.035, 8, 8),
          lavaParticleMaterials[i % 3]
        );

        particle.userData.progress = Math.random();
        particle.userData.speed = 0.12 + Math.random() * 0.12;
        particle.userData.offset = Math.random() * Math.PI * 2;

        lavaParticles.add(particle);
      }

      lavaParticles.visible = false;

      // Partículas da erupção explosiva
      const explosiveParticles = new THREE.Group();
      scene.add(explosiveParticles);

      const particleMaterial = [
        new THREE.MeshBasicMaterial({ color: "#ff6b2e" }),
        new THREE.MeshBasicMaterial({ color: "#ffc477" }),
        new THREE.MeshBasicMaterial({ color: "#d8a18a" })
      ];

      for (let i = 0; i < 110; i++) {
        const particle = new THREE.Mesh(
          new THREE.SphereGeometry(
            0.025 + Math.random() * 0.035,
            8,
            8
          ),
          particleMaterial[i % particleMaterial.length]
        );

        particle.userData.phase = Math.random() * Math.PI * 2;
        particle.userData.speed = 0.65 + Math.random() * 1.5;
        particle.userData.radius = 0.15 + Math.random() * 0.8;
        particle.userData.offset = Math.random() * 2.8;

        explosiveParticles.add(particle);
      }

      explosiveParticles.visible = false;

      // Vista interior / exterior
      function updateCutaway() {
        fullCone.visible = !cutaway;
        cutCone.visible = cutaway;

        chamber.visible = cutaway;
        pipe.visible = cutaway;
        branch.visible = cutaway;
        sideVent.visible = cutaway;

        crater.visible = true;
        craterGlow.visible = true;
      }

      updateCutaway();

      const clock = new THREE.Clock();

      function animate() {
        const time = clock.getElapsedTime();

        volcano.rotation.y = Math.sin(time * 0.12) * 0.055;

        const activeExplosive =
          erupting && eruptionType === "explosiva";

        const activeEffusive =
          erupting && eruptionType === "efusiva";

        explosiveParticles.visible = activeExplosive;

        lavaFlow.visible = activeEffusive;
        innerLava.visible = activeEffusive;
        summitFlow.visible = activeEffusive;
        lavaParticles.visible = activeEffusive;

        if (activeEffusive) {
          const pulse = 1 + Math.sin(time * 3.5) * 0.07;

          lavaMaterial.emissiveIntensity =
            2.5 + Math.sin(time * 4) * 0.7;

          lavaFlow.scale.set(pulse, 1, pulse);

          summitFlow.rotation.z = time * 0.3;

          lavaParticles.children.forEach(particle => {
            particle.userData.progress +=
              particle.userData.speed * 0.016;

            if (particle.userData.progress > 1) {
              particle.userData.progress = 0;
            }

            const point = lavaCurve.getPointAt(
              particle.userData.progress
            );

            const wave = Math.sin(
              time * 5 + particle.userData.offset
            ) * 0.045;

            particle.position.set(
              point.x + wave,
              point.y + wave,
              point.z + wave
            );

            const scale =
              0.8 + Math.sin(
                time * 7 + particle.userData.offset
              ) * 0.25;

            particle.scale.setScalar(scale);
          });
        }

        if (activeExplosive) {
          explosiveParticles.children.forEach(particle => {
            const progress =
              (time * particle.userData.speed +
                particle.userData.offset) % 3.2;

            particle.position.y = 3.2 + progress;

            const spread = 0.2 + progress * 0.22;

            particle.position.x =
              Math.sin(
                time * 1.8 + particle.userData.phase
              ) * spread * particle.userData.radius;

            particle.position.z =
              Math.cos(
                time * 1.4 + particle.userData.phase
              ) * spread * particle.userData.radius;

            particle.scale.setScalar(
              0.7 + Math.sin(
                time * 4 + particle.userData.phase
              ) * 0.2
            );
          });
        }

        renderer.render(scene, camera);
        animationFrame = requestAnimationFrame(animate);
      }

      animate();

      // Redimensionamento
      function resize() {
        if (!host.clientWidth || !host.clientHeight) return;

        camera.aspect = host.clientWidth / host.clientHeight;
        camera.updateProjectionMatrix();

        renderer.setSize(
          host.clientWidth,
          host.clientHeight
        );
      }

      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);

      setError(false);

      return () => {
        cancelAnimationFrame(animationFrame);
        resizeObserver?.disconnect();

        scene.traverse(object => {
          if (object.geometry) {
            object.geometry.dispose();
          }

          if (object.material) {
            if (Array.isArray(object.material)) {
              object.material.forEach(material => material.dispose());
            } else {
              object.material.dispose();
            }
          }
        });

        particleMaterial.forEach(material => material.dispose());
        lavaParticleMaterials.forEach(material => material.dispose());

        renderer.dispose();

        if (host.contains(renderer.domElement)) {
          host.removeChild(renderer.domElement);
        }
      };
    } catch (e) {
      console.error("Erro ao iniciar o modelo 3D:", e);
      setError(true);
    }
  }, [cutaway, erupting, eruptionType]);

  return (
    <div className="scene-wrap">
      {error ? (
        <div className="scene-error">
          <Mountain size={42} />
          <p>Não foi possível iniciar o modelo 3D neste dispositivo.</p>
          <small>
            Podes continuar a consultar os restantes conteúdos do site.
          </small>
        </div>
      ) : (
        <div className="scene" ref={mountRef} />
      )}

      <div className="scene-label">
        <span className="live-dot" />
        MODELO 3D INTERATIVO
      </div>

      <div
        className="scene-controls"
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "10px"
        }}
      >
        <button
          className={eruptionType === "efusiva" ? "control-primary" : ""}
          onClick={() => {
            setEruptionType("efusiva");
            setErupting(true);
          }}
        >
          <Waves size={15} />
          Erupção efusiva
        </button>

        <button
          className={eruptionType === "explosiva" ? "control-primary" : ""}
          onClick={() => {
            setEruptionType("explosiva");
            setErupting(true);
          }}
        >
          <Flame size={15} />
          Erupção explosiva
        </button>

        <button onClick={() => setErupting(value => !value)}>
          {erupting ? <X size={15} /> : <Play size={15} />}
          {erupting ? "Parar erupção" : "Iniciar erupção"}
        </button>

        <button onClick={() => setCutaway(value => !value)}>
          <Activity size={15} />
          {cutaway ? "Vista exterior" : "Ver interior"}
        </button>
      </div>

      <p className="scene-note">
        Modelo esquemático: a lava, a conduta e a câmara magmática
        são representações simplificadas e não reproduzem a estrutura
        real do Etna à escala.
      </p>
    </div>
  );
}

/* =========================================================
   QUIZ
   ========================================================= */

function Quiz() {
  const questions = [
    {
      question: "Em que ilha se localiza o Monte Etna?",
      answers: ["Sardenha", "Sicília", "Córsega", "Malta"],
      correct: 1,
      explanation: "O Etna situa-se na costa oriental da Sicília, em Itália."
    },
    {
      question: "Qual é a relação tectónica mais relevante para a região do Etna?",
      answers: [
        "Afastamento entre as placas Americana e Africana",
        "Convergência entre as placas Africana e Euroasiática",
        "Colisão entre as placas Pacífica e Americana",
        "Afastamento entre as placas Euroasiática e Indiana"
      ],
      correct: 1,
      explanation: "A região integra um contexto tectónico complexo associado à convergência África–Eurásia, à subducção no mar Jónico e a falhas locais."
    },
    {
      question: "Que tipo de magma está frequentemente associado ao Etna?",
      answers: ["Granítico", "Riolítico", "Basáltico", "Andesítico exclusivamente"],
      correct: 2,
      explanation: "O Etna apresenta predominantemente magmas basálticos, embora exista variação na composição."
    },
    {
      question: "Qual é uma manifestação de atividade vulcânica secundária?",
      answers: ["Escoada lávica", "Fumarola", "Projeção de bombas", "Coluna eruptiva"],
      correct: 1,
      explanation: "As fumarolas libertam vapor de água e gases através de aberturas no terreno."
    },
    {
      question: "Qual foi uma consequência da erupção de 1669?",
      answers: [
        "Destruição de Mascali",
        "Destruição de localidades e danos em Catânia",
        "Formação da ilha da Sicília",
        "Extinção definitiva do Etna"
      ],
      correct: 1,
      explanation: "A erupção de 1669 atingiu várias localidades e provocou danos na região de Catânia."
    }
  ];

  const [answers, setAnswers] = useState({});
  const [show, setShow] = useState(false);

  const score = questions.filter(
    (question, index) => answers[index] === question.correct
  ).length;

  return (
    <div className="quiz-box">
      <div className="quiz-top">
        <span className="eyebrow">DESAFIO DO ETNA</span>
        <span>{Object.keys(answers).length}/{questions.length} respondidas</span>
      </div>

      {questions.map((question, index) => (
        <div className="question" key={question.question}>
          <h3>{index + 1}. {question.question}</h3>

          <div className="options">
            {question.answers.map((answer, answerIndex) => (
              <button
                key={answer}
                className={
                  answers[index] === answerIndex
                    ? "option selected"
                    : "option"
                }
                onClick={() => {
                  setAnswers(value => ({
                    ...value,
                    [index]: answerIndex
                  }));
                  setShow(false);
                }}
              >
                {String.fromCharCode(65 + answerIndex)}. {answer}
              </button>
            ))}
          </div>

          {show && (
            <p className={
              answers[index] === question.correct
                ? "feedback good"
                : "feedback bad"
            }>
              {answers[index] === question.correct
                ? "Correto! "
                : "Resposta incorreta. "}
              {question.explanation}
            </p>
          )}
        </div>
      ))}

      <div className="quiz-actions">
        <button
          className="control-primary"
          disabled={Object.keys(answers).length !== questions.length}
          onClick={() => setShow(true)}
        >
          Corrigir respostas
        </button>

        <button
          className="reset"
          onClick={() => {
            setAnswers({});
            setShow(false);
          }}
        >
          <RotateCcw size={15} /> Recomeçar
        </button>
      </div>

      {show && (
        <div className="score">
          Resultado: <strong>{score}/{questions.length}</strong> respostas certas
        </div>
      )}
    </div>
  );
}

/* =========================================================
   APLICAÇÃO PRINCIPAL
   ========================================================= */

function App() {
  const [active, setActive] = useState("inicio");
  const [mobileOpen, setMobileOpen] = useState(false);

  function go(id) {
    setActive(id);
    setMobileOpen(false);
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth"
    });
  }

  return (
    <div className="app">
      <header className="header">
        <a
          className="brand"
          href="#inicio"
          onClick={event => {
            event.preventDefault();
            go("inicio");
          }}
        >
          <span className="brand-mark"><Flame size={20} /></span>
          <span>ETNA<small>ENTRE O FOGO E A TERRA</small></span>
        </a>

        <nav className={mobileOpen ? "nav open" : "nav"}>
          {sections.map(([id, label]) => (
            <button
              key={id}
              className={active === id ? "nav-link active" : "nav-link"}
              onClick={() => go(id)}
            >
              {label}
            </button>
          ))}
        </nav>

        <button
          className="mobile-toggle"
          onClick={() => setMobileOpen(value => !value)}
          aria-label="Abrir menu"
        >
          {mobileOpen ? <X /> : <Menu />}
        </button>
      </header>

      <main>
        <section id="inicio" className="hero">
          <div
            className="hero-bg"
            style={{
              backgroundImage: `
                linear-gradient(
                  90deg,
                  rgba(12,10,12,0.88) 0%,
                  rgba(12,10,12,0.48) 55%,
                  rgba(12,10,12,0.2) 100%
                ),
                url("${images.hero}")
              `,
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat"
            }}
          />

          <div className="hero-content">
            <div className="eyebrow">
              <span className="live-dot" />
              UM GIGANTE VIVO NO MEDITERRÂNEO
            </div>

            <h1>Onde a Terra<br /><em>respira fogo.</em></h1>

            <p>
              Uma viagem científica ao Monte Etna. Descobre a sua localização,
              a história geológica, os mecanismos eruptivos e a relação entre
              os fenómenos vulcânicos e a vida das populações da Sicília.
            </p>

            <div className="hero-actions">
              <button
                className="control-primary"
                onClick={() => go("localizacao")}
              >
                Começar a explorar <ArrowUpRight size={17} />
              </button>

              <button
                className="text-button"
                onClick={() => go("historia")}
              >
                Explorar a história <ArrowDown size={16} />
              </button>
            </div>

            <div className="hero-meta">
              <span><Globe2 size={15} /> Sicília, Itália</span>
              <span><Mountain size={15} /> Estratovulcão ativo</span>
            </div>
          </div>

          <div className="hero-caption">
            37°45′ N&nbsp; 15°00′ E — MAR JÓNICO
          </div>
        </section>

        <section className="intro-strip">
          <div>
            <span className="eyebrow">INTRODUÇÃO</span>
            <h2>Um laboratório natural<br />em constante transformação.</h2>
          </div>

          <p>
            O Etna é um dos vulcões mais ativos do mundo. A sua história permite
            estudar a interação entre a tectónica de placas, a formação do magma,
            as erupções e a transformação contínua da superfície terrestre.
          </p>
        </section>

        <section id="localizacao" className="section">
          <SectionTitle
            number="01"
            eyebrow="LOCALIZAÇÃO E TECTÓNICA"
            title={<>Entre duas placas.<br /><em>Num território em movimento.</em></>}
            description="A localização do Etna está relacionada com um contexto tectónico complexo, onde convergem diferentes processos geodinâmicos."
          />

          <div className="two-col">
            <div className="section-copy">
              <h3>Localização geográfica</h3>

              <p>
                O Monte Etna localiza-se na costa oriental da Sicília, no sul
                de Itália, próximo da cidade de Catânia e junto ao mar Jónico.
                É um grande edifício vulcânico que domina a paisagem regional.
              </p>

              <p>
                A sua área é de aproximadamente 1250 km². A altitude do cume
                varia ao longo do tempo, devido à atividade eruptiva, à
                acumulação de materiais e a alterações na morfologia.
              </p>

              <div className="facts">
                <div><strong>Itália</strong><span>País</span></div>
                <div><strong>Sicília</strong><span>Ilha</span></div>
                <div><strong>Mar Jónico</strong><span>Enquadramento</span></div>
              </div>
            </div>

            <PhotoCard
              src={images.location}
              alt="Vista panorâmica real da paisagem vulcânica do Monte Etna"
              caption="PAISAGEM VULCÂNICA DO MONTE ETNA"
            />
          </div>

          <div className="content-panel">
            <h3>Enquadramento tectónico</h3>

            <p>
              A região do Etna integra a zona de interação entre a placa Africana
              e a placa Euroasiática. No setor do mar Jónico, a litosfera oceânica
              é subductada sob o arco da Calábria, num sistema geodinâmico
              complexo associado à convergência entre África e Eurásia.
            </p>

            <p>
              Contudo, a origem do Etna não pode ser explicada apenas pela
              subducção. A região apresenta também falhas, zonas de extensão
              e estruturas tectónicas locais que influenciam a circulação
              e a ascensão do magma.
            </p>

            <p>
              As fraturas da crosta podem funcionar como vias de passagem
              para o magma, permitindo a sua ascensão até à superfície.
              A interação entre os processos tectónicos e magmáticos explica
              a complexidade geológica da região.
            </p>
          </div>

          <div className="eruption-grid">
            <InfoCard icon={Globe2} title="Convergência">
              A região está associada à aproximação das placas Africana e Euroasiática.
            </InfoCard>

            <InfoCard icon={Activity} title="Subducção">
              A litosfera oceânica do mar Jónico mergulha sob o arco da Calábria.
            </InfoCard>

            <InfoCard icon={Mountain} title="Falhas e fraturas">
              Estruturas tectónicas locais condicionam a circulação e a ascensão do magma.
            </InfoCard>
          </div>
        </section>

        <section id="historia" className="section dark-section">
          <SectionTitle
            number="02"
            eyebrow="HISTÓRIA GEOLÓGICA E ERUPTIVA"
            title={<>Uma história escrita<br /><em>em lava e cinzas.</em></>}
            description="A construção do Etna resultou de sucessivas fases de atividade vulcânica, que modificaram a paisagem da Sicília ao longo de centenas de milhares de anos."
          />

          <div className="section-copy">
            <h3>Como se formou o Etna?</h3>

            <p>
              A atividade vulcânica na região é antiga. Os primeiros produtos
              vulcânicos conhecidos remontam a várias centenas de milhares de
              anos. As primeiras manifestações ocorreram em ambiente submarino,
              quando parte da região estava coberta pelo mar.
            </p>

            <p>
              O contacto da lava com a água originou estruturas características,
              como as lavas em almofada. Posteriormente, a atividade passou
              a desenvolver-se em ambiente subaéreo, contribuindo para a
              construção de edifícios vulcânicos sucessivos.
            </p>

            <p>
              O atual Etna é o resultado de uma evolução complexa, marcada
              por episódios de construção, colapso, abertura de fraturas
              e formação de novos cones e crateras.
            </p>
          </div>

          <div className="timeline">
            {[
              ["Há várias centenas de milhares de anos", "Primeiras manifestações", "A atividade vulcânica regional desenvolve-se inicialmente em ambiente submarino."],
              ["Fases posteriores", "Construção subaérea", "A atividade passa a ocorrer acima do nível do mar e desenvolve edifícios vulcânicos."],
              ["122 a.C.", "Grande erupção histórica", "Uma erupção explosiva provocou consequências importantes na região de Catânia."],
              ["1669", "Uma das erupções mais destrutivas", "A erupção durou 122 dias e a lava percorreu cerca de 17 km, atingindo várias localidades."],
              ["1928", "Destruição de Mascali", "Uma escoada lávica atingiu e destruiu grande parte da localidade de Mascali."],
              ["1991–1993", "Erupção prolongada", "Um episódio eruptivo de 473 dias ocorreu no flanco oriental do vulcão."],
              ["2002–2003", "Atividade explosiva e efusiva", "Um episódio importante incluiu emissão de lava, cinzas e alterações na paisagem."],
              ["2026", "Atividade recente", "Os registos consultados incluem um episódio eruptivo em 29–30 de outubro de 2026."]
            ].map(([date, title, description]) => (
              <div className="timeline-item" key={date}>
                <span className="timeline-date">{date}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="content-panel">
            <h3>A erupção de 1669</h3>

            <p>
              A erupção de 1669 é considerada uma das mais destrutivas da
              história do Etna. Começou a 11 de março e terminou a 11 de julho,
              prolongando-se por 122 dias.
            </p>

            <p>
              A atividade abriu fraturas no flanco sul e originou uma extensa
              escoada lávica. A lava percorreu aproximadamente 17 km e cobriu
              uma área de cerca de 40 km², destruindo várias localidades e
              atingindo setores da cidade de Catânia.
            </p>

            <p>
              Os estudos históricos consultados indicam que a erupção não
              provocou mortes ou ferimentos diretamente, apesar da enorme
              destruição material e económica.
            </p>
          </div>
        </section>

        <section id="primaria" className="section">
          <SectionTitle
            number="03"
            eyebrow="ATIVIDADE VULCÂNICA PRIMÁRIA"
            title={<>Quando o magma<br /><em>chega à superfície.</em></>}
            description="A atividade primária corresponde aos fenómenos eruptivos diretamente associados à emissão de magma, gases e materiais vulcânicos."
          />

          <div className="content-panel">
            <h3>Predomínio de atividade efusiva</h3>

            <p>
              O Etna apresenta frequentemente atividade efusiva, caracterizada
              pela emissão de lava que escoa pelas vertentes do vulcão.
              Quando arrefece e solidifica, a lava origina novas rochas
              vulcânicas e modifica a morfologia do edifício vulcânico.
            </p>

            <p>
              As escoadas podem ser emitidas pelas crateras do cume ou por
              aberturas em fraturas nos flancos. A sua extensão depende
              de fatores como o volume de lava, a taxa de emissão, a
              viscosidade e a inclinação do terreno.
            </p>
          </div>

          <div className="two-col">
            <PhotoCard
              src={images.primary}
              alt="Escoada de lava durante a erupção do Monte Etna em 2002"
              caption="ESCOADA LÁVICA — ERUPÇÃO DE 2002"
            />

            <div className="section-copy">
              <h3>Também existe atividade explosiva</h3>

              <p>
                O Etna apresenta episódios explosivos, frequentemente de tipo
                estromboliano. Nestes episódios, a expansão dos gases no magma
                pode provocar explosões e projetar fragmentos de lava,
                lapilli e cinzas.
              </p>

              <p>
                Podem ocorrer fontes de lava, colunas de cinzas e episódios
                paroxísticos, que correspondem a fases de atividade
                particularmente intensa e relativamente curta.
              </p>
            </div>
          </div>

          <PhotoCard
            src={images.explosive}
            alt="Pluma de cinzas emitida pelo Monte Etna"
            caption="EMISSÃO DE CINZAS — MONTE ETNA"
          />

          <div className="eruption-grid">
            <InfoCard icon={Waves} title="Atividade efusiva">
              Emissão de lava relativamente fluida, que escoa pelas vertentes e solidifica.
            </InfoCard>

            <InfoCard icon={Flame} title="Atividade estromboliana">
              Explosões intermitentes associadas à libertação e expansão de gases.
            </InfoCard>

            <InfoCard icon={Activity} title="Atividade paroxística">
              Episódios de intensidade elevada, que podem produzir fontes de lava e cinzas.
            </InfoCard>
          </div>

          <div className="content-panel">
            <h3>Relação entre o tipo de magma e a atividade eruptiva</h3>

            <p>
              O Etna apresenta predominantemente magmas de composição basáltica.
              Estes possuem geralmente um teor de sílica relativamente baixo
              e temperaturas elevadas, características que favorecem uma
              viscosidade relativamente reduzida.
            </p>

            <p>
              Um magma menos viscoso permite, em geral, que os gases se
              libertem com maior facilidade e que a lava escoe. Por isso,
              são frequentes as manifestações efusivas.
            </p>

            <p>
              No entanto, a atividade não é exclusivamente efusiva. A
              acumulação e expansão de gases, as alterações nas condições
              do magma e a interação entre os diferentes materiais podem
              originar episódios explosivos.
            </p>

            <p>
              A composição do magma influencia o comportamento eruptivo,
              mas não determina isoladamente o tipo de erupção.
            </p>
          </div>

          <div className="comparison">
            <div>
              <h3>Magma basáltico</h3>
              <ul>
                <li>Teor de sílica geralmente baixo.</li>
                <li>Temperatura geralmente elevada.</li>
                <li>Viscosidade relativamente reduzida.</li>
                <li>Facilita o escoamento da lava.</li>
              </ul>
            </div>

            <div>
              <h3>Consequências possíveis</h3>
              <ul>
                <li>Escoadas lávicas extensas.</li>
                <li>Libertação de gases.</li>
                <li>Explosões estrombolianas.</li>
                <li>Emissão de cinzas e fragmentos.</li>
              </ul>
            </div>
          </div>
        </section>

        <section id="residual" className="section dark-section">
          <SectionTitle
            number="04"
            eyebrow="ATIVIDADE SECUNDÁRIA OU RESIDUAL"
            title={<>O vulcão continua ativo<br /><em>mesmo sem erupções.</em></>}
            description="A atividade secundária ou residual corresponde a manifestações de calor e libertação de gases que podem persistir sem que esteja a ocorrer uma erupção."
          />

          <div className="two-col">
            <div className="section-copy">
              <h3>O que é a atividade residual?</h3>

              <p>
                Mesmo durante períodos sem emissão de lava, o sistema
                vulcânico pode continuar a libertar energia térmica e gases.
                O calor proveniente de materiais magmáticos pode aquecer
                as rochas e a água subterrânea.
              </p>

              <p>
                Estas manifestações permitem estudar a circulação de fluidos
                e acompanhar alterações no comportamento do sistema vulcânico.
              </p>
            </div>

            <PhotoCard
              src={images.residual}
              alt="Fumarolas reais do Monte Etna"
              caption="FUMAROLAS DO MONTE ETNA"
            />
          </div>

          <div className="eruption-grid">
            <InfoCard icon={Waves} title="Fumarolas">
              Emissões de vapor de água e gases através de fraturas e aberturas na superfície.
            </InfoCard>

            <InfoCard icon={Activity} title="Desgaseificação">
              Libertação de gases vulcânicos, como vapor de água, dióxido de carbono e dióxido de enxofre.
            </InfoCard>

            <InfoCard icon={Thermometer} title="Anomalias térmicas">
              Zonas onde se registam temperaturas superiores às do terreno envolvente.
            </InfoCard>
          </div>

          <div className="content-panel">
            <h3>Circulação hidrotermal</h3>

            <p>
              A água da chuva pode infiltrar-se nas rochas e circular em
              profundidade. Quando entra em contacto com materiais aquecidos
              pelo sistema magmático, a sua temperatura aumenta.
            </p>

            <p>
              Esta água pode regressar à superfície através de fraturas,
              transportando calor e substâncias dissolvidas. A circulação
              hidrotermal é uma das manifestações associadas à energia
              interna do vulcão.
            </p>

            <p>
              As emissões gasosas e as anomalias térmicas são acompanhadas
              pelos cientistas, pois as suas variações podem fornecer
              informação sobre o comportamento do sistema vulcânico.
            </p>
          </div>
        </section>

        <section id="impactos" className="section">
          <SectionTitle
            number="05"
            eyebrow="IMPACTOS NA REGIÃO"
            title={<>A força que transforma<br /><em>um território.</em></>}
            description="A atividade vulcânica influencia a paisagem, a economia, os ecossistemas e a vida das populações da Sicília."
          />

          <div className="two-col">
            <div className="impact-card positive">
              <Leaf size={32} />
              <h3>Impactos positivos</h3>
              <ul>
                <li><strong>Solos férteis:</strong> os materiais vulcânicos alterados contribuem para solos com características favoráveis a determinadas culturas agrícolas.</li>
                <li><strong>Agricultura:</strong> a região é conhecida pela produção de vinho, fruta e outros produtos agrícolas.</li>
                <li><strong>Turismo:</strong> a paisagem vulcânica atrai visitantes e dinamiza atividades económicas.</li>
                <li><strong>Investigação:</strong> o Etna constitui um laboratório natural para a Geologia e a Vulcanologia.</li>
                <li><strong>Património natural:</strong> a diversidade de paisagens e estruturas geológicas tem elevado valor científico e paisagístico.</li>
              </ul>
            </div>

            <div className="impact-card negative">
              <AlertTriangle size={32} />
              <h3>Impactos negativos</h3>
              <ul>
                <li><strong>Escoadas lávicas:</strong> podem destruir habitações, estradas, terrenos agrícolas e outras infraestruturas.</li>
                <li><strong>Queda de cinzas:</strong> pode afetar a qualidade do ar, os transportes, a agricultura e os edifícios.</li>
                <li><strong>Gases:</strong> determinadas concentrações de gases vulcânicos podem representar perigo para a saúde.</li>
                <li><strong>Explosões:</strong> podem projetar fragmentos e materiais vulcânicos.</li>
                <li><strong>Prejuízos económicos:</strong> a atividade pode provocar interrupções no turismo, na agricultura e nos transportes.</li>
              </ul>
            </div>
          </div>

          <div className="content-panel">
            <h3>Uma relação de coexistência</h3>

            <p>
              As populações da região vivem numa área que oferece recursos
              naturais e oportunidades económicas, mas que está também
              sujeita a perigos vulcânicos. A ocupação do território deve,
              por isso, considerar a perigosidade, a exposição das pessoas
              e a vulnerabilidade das construções e infraestruturas.
            </p>
          </div>
        </section>

        <section id="prevencao" className="section dark-section">
          <SectionTitle
            number="06"
            eyebrow="PREVENÇÃO E GESTÃO DO RISCO"
            title={<>Conhecer o perigo.<br /><em>Reduzir o risco.</em></>}
            description="Não é possível impedir uma erupção, mas é possível reduzir as suas consequências através da ciência, do planeamento e da preparação das populações."
          />

          <div className="content-panel">
            <h3>Monitorização científica</h3>

            <p>
              O INGV acompanha continuamente o Etna através de diferentes
              instrumentos e técnicas. A monitorização permite identificar
              alterações na atividade e fornecer informação às autoridades
              responsáveis pela gestão do risco.
            </p>
          </div>

          <div className="eruption-grid">
            <InfoCard icon={Activity} title="Monitorização sísmica">
              Os sismómetros registam sismos e tremores associados à dinâmica interna do vulcão.
            </InfoCard>

            <InfoCard icon={MapPin} title="Deformação do terreno">
              Técnicas geodésicas e satélites permitem identificar alterações na superfície.
            </InfoCard>

            <InfoCard icon={Microscope} title="Análise de gases">
              A composição e a quantidade dos gases emitidos são parâmetros importantes.
            </InfoCard>

            <InfoCard icon={Thermometer} title="Observação térmica">
              Câmaras e sensores ajudam a identificar anomalias de temperatura.
            </InfoCard>

            <InfoCard icon={Globe2} title="Observação por satélite">
              Permite acompanhar alterações da superfície e algumas emissões de cinzas.
            </InfoCard>

            <InfoCard icon={ShieldCheck} title="Planos de emergência">
              Organizam a resposta das autoridades e a proteção das populações.
            </InfoCard>
          </div>

          <div className="content-panel">
            <h3>Medidas de prevenção e proteção</h3>

            <ol>
              <li>Respeitar os alertas e as indicações das autoridades.</li>
              <li>Evitar a aproximação de crateras e zonas interditas.</li>
              <li>Conhecer os planos de emergência e as rotas de evacuação.</li>
              <li>Seguir informação oficial sobre queda de cinzas e qualidade do ar.</li>
              <li>Proteger os edifícios e as infraestruturas de acordo com as recomendações locais.</li>
              <li>Garantir que a população conhece os procedimentos de segurança.</li>
            </ol>
          </div>

          <div className="safety-note">
            <ShieldCheck size={25} />
            <div>
              <strong>Informação essencial</strong>
              <p>
                A monitorização não permite prever com certeza o momento,
                a duração ou a dimensão de uma erupção. Em situações reais,
                devem ser sempre seguidas as instruções das autoridades
                italianas e da Proteção Civil.
              </p>
            </div>
          </div>
        </section>

        <section id="curiosidades" className="section">
          <SectionTitle
            number="07"
            eyebrow="CURIOSIDADES E DADOS"
            title={<>Um vulcão de<br /><em>recordes e contrastes.</em></>}
            description="Alguns dados ajudam a compreender a dimensão geológica, histórica e humana do Etna."
          />

          <div className="stats-grid">
            <div className="stat-card">
              <span className="eyebrow">ÁREA APROXIMADA</span>
              <strong>1250 km²</strong>
              <p>Extensão aproximada do edifício vulcânico.</p>
            </div>

            <div className="stat-card">
              <span className="eyebrow">ERUPÇÃO DE 1669</span>
              <strong>122 dias</strong>
              <p>Duração do episódio eruptivo.</p>
            </div>

            <div className="stat-card">
              <span className="eyebrow">ESCOADA DE 1669</span>
              <strong>~17 km</strong>
              <p>Comprimento máximo aproximado da escoada.</p>
            </div>

            <div className="stat-card">
              <span className="eyebrow">ERUPÇÃO DE 1991–93</span>
              <strong>473 dias</strong>
              <p>Duração de um dos episódios mais prolongados da história recente.</p>
            </div>
          </div>

          <div className="content-panel">
            <h3>Qual foi a última erupção?</h3>

            <p>
              Nas fontes consultadas para esta versão, o episódio eruptivo
              mais recente identificado ocorreu entre 29 e 30 de outubro
              de 2026. A atividade vulcânica é dinâmica, pelo que esta
              informação deve ser atualizada através dos comunicados do INGV.
            </p>

            <a
              className="source-inline"
              href="https://www.ct.ingv.it/"
              target="_blank"
              rel="noreferrer"
            >
              Consultar o INGV <ArrowUpRight size={15} />
            </a>
          </div>

          <div className="content-panel">
            <h3>Quantas vítimas provocou?</h3>

            <p>
              Não existe um total histórico único e consensual de vítimas
              diretamente atribuíveis às erupções do Etna. No caso de 1669,
              os estudos históricos consultados indicam que a erupção não
              causou mortes ou ferimentos diretamente, apesar da destruição
              de várias localidades e de importantes prejuízos económicos.
            </p>

            <p>
              É importante distinguir as consequências da erupção de 1669
              das vítimas do terramoto de 1693, que foi um acontecimento
              sísmico posterior e diferente.
            </p>
          </div>

          <div className="content-panel">
            <h3>Qual foi o grau de destruição?</h3>

            <p>
              A erupção de 1669 foi uma das mais destrutivas da história
              do Etna. A lava percorreu aproximadamente 17 km, cobriu
              cerca de 40 km² e destruiu várias localidades, provocando
              também danos em setores da cidade de Catânia.
            </p>

            <p>
              Em 1928, uma escoada lávica destruiu grande parte da localidade
              de Mascali, constituindo outro exemplo marcante do impacto
              da atividade vulcânica na ocupação humana.
            </p>
          </div>

          <div className="eruption-grid">
            <InfoCard icon={Mountain} title="1. Valle del Bove">
              É uma grande depressão na vertente oriental do Etna, associada à evolução e ao colapso de partes do edifício vulcânico.
            </InfoCard>

            <InfoCard icon={Activity} title="2. Grutas vulcânicas">
              Algumas escoadas podem formar tubos de lava, cavidades subterrâneas criadas durante o arrefecimento.
            </InfoCard>

            <InfoCard icon={Thermometer} title="3. Neve no cume">
              Apesar da atividade vulcânica, o Etna pode apresentar neve durante o inverno devido à altitude e às condições climáticas.
            </InfoCard>
          </div>
        </section>

        <section id="simulacao" className="section simulation-section">
          <SectionTitle
            number="08"
            eyebrow="MODELO INTERATIVO"
            title={<>Explora o <em>Etna em 3D.</em></>}
            description="Compara a atividade efusiva e explosiva e observa o interior esquemático do vulcão."
          />

          <VolcanoScene />

          <div className="content-panel">
            <h3>Como interpretar o modelo?</h3>

            <p>
              Na vista exterior, o cone representa o edifício vulcânico.
              Na vista interior, é possível observar uma representação
              simplificada da câmara magmática, da conduta principal e
              de uma ramificação lateral. A estrutura real do Etna é
              muito mais complexa e não corresponde a uma única câmara
              magmática de forma esférica.
            </p>

            <p>
              A erupção efusiva é representada por uma escoada de lava
              incandescente ao longo da encosta. A erupção explosiva é
              representada pela projeção de partículas acima da cratera.
              Estas animações são ilustrativas e não constituem previsões.
            </p>
          </div>
        </section>

        <section id="atividades" className="section explore-section">
          <SectionTitle
            number="09"
            eyebrow="CONSOLIDAÇÃO DOS CONHECIMENTOS"
            title={<>Testa os teus <em>conhecimentos.</em></>}
            description="Responde às cinco perguntas de escolha múltipla e verifica o que aprendeste sobre o Monte Etna."
          />

          <div className="activities">
            <div>
              <div className="activity-title">
                <BookOpen />
                <div>
                  <span className="eyebrow">ATIVIDADE FINAL</span>
                  <h3>Quiz do Etna</h3>
                </div>
              </div>

              <Quiz />
            </div>
          </div>
        </section>

        <section id="fontes" className="section sources-section">
          <SectionTitle
            number="10"
            eyebrow="BIBLIOGRAFIA E FONTES"
            title={<>Conhecimento com <em>fundamento.</em></>}
            description="A informação científica deve ser consultada e confrontada com fontes institucionais e publicações especializadas."
          />

          <div className="source-links">
            {sources.map(source => (
              <a
                key={source.name}
                href={source.url}
                target="_blank"
                rel="noreferrer"
              >
                <span>
                  <strong>{source.name}</strong>
                  <small>{source.description}</small>
                </span>
                <ArrowUpRight />
              </a>
            ))}
          </div>

          <p className="disclaimer">
            Projeto educativo. Os modelos e imagens têm finalidade ilustrativa.
            A informação sobre atividade recente deve ser confirmada nos
            comunicados oficiais do INGV. Para decisões de segurança,
            devem ser seguidas as indicações das autoridades competentes.
          </p>
        </section>
      </main>

      <footer>
        <a
          className="brand"
          href="#inicio"
          onClick={event => {
            event.preventDefault();
            go("inicio");
          }}
        >
          <span className="brand-mark"><Flame size={18} /></span>
          <span>ETNA<small>ENTRE O FOGO E A TERRA</small></span>
        </a>

        <span>Projeto educativo · 2026</span>

        <button onClick={() => go("inicio")}>
          Voltar ao topo ↑
        </button>
      </footer>
    </div>
  );
}

export default App;
