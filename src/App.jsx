
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  Activity, ArrowDown, ArrowUpRight, BookOpen, Flame,
  Globe2, Menu, Mountain, Play, RotateCcw, ShieldCheck,
  X, MapPin, Clock, Thermometer, Waves, Leaf, AlertTriangle,
  Microscope, ChevronDown, CheckCircle2, GraduationCap
} from "lucide-react";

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

function VolcanoScene() {
  const mountRef = useRef(null);
  const [erupting, setErupting] = useState(false);
  const [cutaway, setCutaway] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    const host = mountRef.current;
    if (!host) return;

    let renderer;
    let frame;
    let resizeObserver;

    try {
      const width = Math.max(host.clientWidth, 300);
      const height = Math.max(host.clientHeight, 300);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color("#151316");

      const camera = new THREE.PerspectiveCamera(
        42, width / height, 0.1, 100
      );
      camera.position.set(0, 3.5, 8.5);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false
      });

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      host.appendChild(renderer.domElement);

      scene.add(new THREE.AmbientLight(0xffffff, 1.5));

      const light = new THREE.DirectionalLight(0xffc28a, 2.4);
      light.position.set(4, 7, 5);
      scene.add(light);

      const volcano = new THREE.Group();
      scene.add(volcano);

      const mountain = new THREE.Mesh(
        new THREE.ConeGeometry(2.35, 3.5, 64, 18, true),
        new THREE.MeshStandardMaterial({
          color: "#51413c",
          roughness: 1,
          side: THREE.DoubleSide
        })
      );
      mountain.position.y = 1.45;
      volcano.add(mountain);

      const crater = new THREE.Mesh(
        new THREE.CylinderGeometry(0.58, 0.32, 0.16, 48, 1, true),
        new THREE.MeshStandardMaterial({
          color: "#211719",
          side: THREE.DoubleSide
        })
      );
      crater.position.y = 3.15;
      volcano.add(crater);

      const lava = new THREE.Mesh(
        new THREE.CircleGeometry(0.31, 40),
        new THREE.MeshBasicMaterial({ color: "#ff5b24" })
      );
      lava.rotation.x = -Math.PI / 2;
      lava.position.y = 3.12;
      volcano.add(lava);

      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(3.2, 3.5, 0.25, 64),
        new THREE.MeshStandardMaterial({ color: "#292326" })
      );
      base.position.y = -0.36;
      volcano.add(base);

      const chamber = new THREE.Mesh(
        new THREE.SphereGeometry(0.62, 32, 20),
        new THREE.MeshStandardMaterial({
          color: "#ff572b",
          emissive: "#9b2108"
        })
      );
      chamber.position.y = -0.1;
      chamber.visible = cutaway;
      volcano.add(chamber);

      const pipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.2, 2.2, 20),
        new THREE.MeshStandardMaterial({
          color: "#ed5529",
          emissive: "#75200c"
        })
      );
      pipe.position.y = 1.15;
      pipe.visible = cutaway;
      volcano.add(pipe);

      const particles = new THREE.Group();
      scene.add(particles);

      for (let i = 0; i < 95; i++) {
        const particle = new THREE.Mesh(
          new THREE.SphereGeometry(0.04, 8, 8),
          new THREE.MeshBasicMaterial({
            color: i % 3 ? "#ff7a32" : "#ffd08a"
          })
        );

        particle.userData.phase = Math.random() * Math.PI * 2;
        particle.userData.speed = 0.5 + Math.random() * 1.3;
        particle.userData.radius = Math.random() * 0.8;
        particles.add(particle);
      }

      particles.visible = erupting;

      const clock = new THREE.Clock();

      function animate() {
        const time = clock.getElapsedTime();

        volcano.rotation.y = Math.sin(time * 0.16) * 0.12;

        particles.children.forEach(particle => {
          const height =
            (time * particle.userData.speed +
              particle.userData.phase) % 3;

          particle.position.y = 3.25 + height;
          particle.position.x =
            Math.sin(time * 1.5 + particle.userData.phase) *
            particle.userData.radius * (height / 3);

          particle.position.z =
            Math.cos(time * 1.2 + particle.userData.phase) *
            particle.userData.radius * (height / 3);
        });

        renderer.render(scene, camera);
        frame = requestAnimationFrame(animate);
      }

      animate();

      function resize() {
        if (!host.clientWidth || !host.clientHeight) return;
        camera.aspect = host.clientWidth / host.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(host.clientWidth, host.clientHeight);
      }

      resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(host);
      setError(false);

      return () => {
        cancelAnimationFrame(frame);
        resizeObserver?.disconnect();

        scene.traverse(object => {
          if (object.geometry) object.geometry.dispose();
          if (object.material) {
            if (Array.isArray(object.material)) {
              object.material.forEach(material => material.dispose());
            } else {
              object.material.dispose();
            }
          }
        });

        renderer.dispose();

        if (host.contains(renderer.domElement)) {
          host.removeChild(renderer.domElement);
        }
      };
    } catch (e) {
      console.error("Erro ao iniciar o modelo 3D:", e);
      setError(true);
    }
  }, [cutaway, erupting]);

  return (
    <div className="scene-wrap">
      {error ? (
        <div className="scene-error">
          <Mountain size={42} />
          <p>Não foi possível iniciar o modelo 3D neste dispositivo.</p>
          <small>Podes continuar a consultar os restantes conteúdos do site.</small>
        </div>
      ) : (
        <div className="scene" ref={mountRef} />
      )}

      <div className="scene-label">
        <span className="live-dot" />
        MODELO 3D ESQUEMÁTICO
      </div>

      <div className="scene-controls">
        <button
          className="control-primary"
          onClick={() => setErupting(value => !value)}
        >
          <Play size={15} />
          {erupting ? "Parar erupção" : "Iniciar erupção"}
        </button>

        <button onClick={() => setCutaway(value => !value)}>
          <Activity size={15} />
          {cutaway ? "Ocultar interior" : "Ver interior"}
        </button>
      </div>

      <p className="scene-note">
        Modelo ilustrativo, sem valor de previsão científica.
      </p>
    </div>
  );
}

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
                className={answers[index] === answerIndex ? "option selected" : "option"}
                onClick={() => {
                  setAnswers(value => ({ ...value, [index]: answerIndex }));
                  setShow(false);
                }}
              >
                {String.fromCharCode(65 + answerIndex)}. {answer}
              </button>
            ))}
          </div>

          {show && (
            <p className={answers[index] === question.correct ? "feedback good" : "feedback bad"}>
              {answers[index] === question.correct ? "Correto! " : "Resposta incorreta. "}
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
        <button className="reset" onClick={() => {
          setAnswers({});
          setShow(false);
        }}>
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

function EscapeRoom() {
  const challenges = [
    {
      title: "O enigma da localização",
      question: "Em que ilha italiana se encontra o Etna?",
      options: ["Sicília", "Sardenha", "Córsega"],
      correct: 0,
      clue: "O Etna ergue-se na costa oriental da maior ilha do Mediterrâneo."
    },
    {
      title: "O enigma das placas",
      question: "Que placas estão envolvidas no contexto tectónico regional?",
      options: [
        "Africana e Euroasiática",
        "Pacífica e Americana",
        "Indiana e Australiana"
      ],
      correct: 0,
      clue: "A região está associada à convergência África–Eurásia."
    },
    {
      title: "O enigma do magma",
      question: "Qual é a composição predominante de muitos magmas do Etna?",
      options: ["Granítica", "Basáltica", "Calcária"],
      correct: 1,
      clue: "É um magma geralmente quente e com teor de sílica relativamente baixo."
    },
    {
      title: "O enigma das fumarolas",
      question: "O que libertam as fumarolas?",
      options: [
        "Apenas lava",
        "Vapor de água e gases",
        "Apenas blocos rochosos"
      ],
      correct: 1,
      clue: "São manifestações de atividade vulcânica secundária."
    },
    {
      title: "O enigma da prevenção",
      question: "Qual é uma medida essencial de prevenção?",
      options: [
        "Ignorar os alertas",
        "Aproximar-se das crateras",
        "Respeitar as indicações das autoridades"
      ],
      correct: 2,
      clue: "A proteção das populações depende da informação e do cumprimento dos planos de emergência."
    }
  ];

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);

  const current = challenges[step];
  const score = challenges.filter((item, index) => answers[index] === item.correct).length;

  function choose(index) {
    setAnswers(value => ({ ...value, [step]: index }));
  }

  function next() {
    if (step === challenges.length - 1) {
      setFinished(true);
    } else {
      setStep(value => value + 1);
    }
  }

  function reset() {
    setStep(0);
    setAnswers({});
    setFinished(false);
  }

  return (
    <div className="escape-box">
      <div className="quiz-top">
        <span className="eyebrow">MISSÃO GEOLÓGICA</span>
        <span>{finished ? "Missão concluída" : `Desafio ${step + 1} de ${challenges.length}`}</span>
      </div>

      {finished ? (
        <div className="escape-finish">
          <CheckCircle2 size={48} />
          <h3>Missão concluída!</h3>
          <p>Concluíste os cinco desafios sobre o Monte Etna.</p>
          <strong>{score}/{challenges.length} respostas certas</strong>
          <button className="control-primary" onClick={reset}>Repetir missão</button>
        </div>
      ) : (
        <>
          <span className="eyebrow">DESAFIO {String(step + 1).padStart(2, "0")}</span>
          <h3>{current.title}</h3>
          <p>{current.question}</p>

          <div className="options">
            {current.options.map((option, index) => (
              <button
                key={option}
                className={answers[step] === index ? "option selected" : "option"}
                onClick={() => choose(index)}
              >
                {String.fromCharCode(65 + index)}. {option}
              </button>
            ))}
          </div>

          {answers[step] !== undefined && (
            <p className="feedback good">{current.clue}</p>
          )}

          <button
            className="control-primary"
            disabled={answers[step] === undefined}
            onClick={next}
          >
            {step === challenges.length - 1 ? "Concluir missão" : "Próximo desafio"}
            <ArrowUpRight size={15} />
          </button>
        </>
      )}
    </div>
  );
}

function App() {
  const [active, setActive] = useState("inicio");
  const [mobileOpen, setMobileOpen] = useState(false);

  function go(id) {
    setActive(id);
    setMobileOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div className="app">
      <header className="header">
        <a className="brand" href="#inicio" onClick={event => {
          event.preventDefault();
          go("inicio");
        }}>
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

        <button className="mobile-toggle" onClick={() => setMobileOpen(value => !value)} aria-label="Abrir menu">
          {mobileOpen ? <X /> : <Menu />}
        </button>
      </header>

      <main>
        <section id="inicio" className="hero">
          <div className="hero-bg" />
          <div className="hero-content">
            <div className="eyebrow"><span className="live-dot" /> UM GIGANTE VIVO NO MEDITERRÂNEO</div>
            <h1>Onde a Terra<br /><em>respira fogo.</em></h1>
            <p>
              Uma viagem científica ao Monte Etna. Descobre a sua localização,
              a história geológica, os mecanismos eruptivos e a relação entre
              os fenómenos vulcânicos e a vida das populações da Sicília.
            </p>
            <div className="hero-actions">
              <button className="control-primary" onClick={() => go("localizacao")}>
                Começar a explorar <ArrowUpRight size={17} />
              </button>
              <button className="text-button" onClick={() => go("historia")}>
                Explorar a história <ArrowDown size={16} />
              </button>
            </div>
            <div className="hero-meta">
              <span><Globe2 size={15} /> Sicília, Itália</span>
              <span><Mountain size={15} /> Estratovulcão ativo</span>
            </div>
          </div>
          <div className="hero-caption">37°45′ N&nbsp; 15°00′ E — MAR JÓNICO</div>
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
            <div className="image-card">
              <img src="https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1100&q=85" alt="Paisagem montanhosa" />
              <div className="image-caption">PAISAGEM VULCÂNICA E MONTANHOSA</div>
            </div>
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
            <div className="image-card">
              <img src="https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=1100&q=85" alt="Paisagem natural" />
              <div className="image-caption">PROCESSOS NATURAIS</div>
            </div>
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
            <div className="image-card">
              <img src="https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1100&q=85" alt="Paisagem natural" />
              <div className="image-caption">AMBIENTE NATURAL</div>
            </div>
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
            <a className="source-inline" href="https://www.ct.ingv.it/" target="_blank" rel="noreferrer">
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
            description="Observa uma representação esquemática do edifício vulcânico e experimenta ativar uma animação ilustrativa de erupção."
          />
          <VolcanoScene />
          <div className="content-panel">
            <h3>Como interpretar o modelo?</h3>
            <p>
              A câmara magmática, a conduta, a cratera e o cone vulcânico
              são representações simplificadas. A estrutura real do Etna
              é muito mais complexa e não corresponde a uma única câmara
              magmática de forma esférica.
            </p>
          </div>
        </section>

        <section id="atividades" className="section explore-section">
          <SectionTitle
            number="09"
            eyebrow="CONSOLIDAÇÃO DOS CONHECIMENTOS"
            title={<>Aprender também é <em>explorar.</em></>}
            description="Testa os teus conhecimentos científicos e resolve os desafios sobre o Monte Etna."
          />

          <div className="activities">
            <div>
              <div className="activity-title">
                <BookOpen />
                <div>
                  <span className="eyebrow">ATIVIDADE 01</span>
                  <h3>Quiz do Etna</h3>
                </div>
              </div>
              <Quiz />
            </div>

            <div>
              <div className="activity-title">
                <GraduationCap />
                <div>
                  <span className="eyebrow">ATIVIDADE 02</span>
                  <h3>Escape Room — O Mistério do Etna</h3>
                </div>
              </div>
              <EscapeRoom />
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
              <a key={source.name} href={source.url} target="_blank" rel="noreferrer">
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
        <a className="brand" href="#inicio" onClick={event => {
          event.preventDefault();
          go("inicio");
        }}>
          <span className="brand-mark"><Flame size={18} /></span>
          <span>ETNA<small>ENTRE O FOGO E A TERRA</small></span>
        </a>
        <span>Projeto educativo · 2026</span>
        <button onClick={() => go("inicio")}>Voltar ao topo ↑</button>
      </footer>
    </div>
  );
}

export default App;

