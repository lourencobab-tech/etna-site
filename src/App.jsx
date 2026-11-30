
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  Activity, ArrowDown, ArrowUpRight, BookOpen,
  Flame, Globe2, Menu, Mountain, Play,
  RotateCcw, ShieldCheck, X
} from "lucide-react";

const sections = [
  ["inicio", "Início"],
  ["vulcao", "O vulcão"],
  ["erupcoes", "Erupções"],
  ["simulacao", "Simulação"],
  ["explorar", "Atividades"],
  ["fontes", "Fontes"]
];

function VolcanoScene() {
  const mountRef = useRef(null);
  const [erupting, setErupting] = useState(false);
  const [cutaway, setCutaway] = useState(false);

  useEffect(() => {
    const host = mountRef.current;
    if (!host) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#151316");

    const camera = new THREE.PerspectiveCamera(
      42,
      host.clientWidth / host.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 3.5, 8.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    host.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 1.5));

    const light = new THREE.DirectionalLight(0xffc28a, 2.4);
    light.position.set(4, 7, 5);
    scene.add(light);

    const volcano = new THREE.Group();
    scene.add(volcano);

    const mountainGeometry = new THREE.ConeGeometry(
      2.35, 3.5, 64, 18, true
    );

    const mountain = new THREE.Mesh(
      mountainGeometry,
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

    let frame;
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
      camera.aspect = host.clientWidth / host.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(host.clientWidth, host.clientHeight);
    }

    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      renderer.dispose();

      if (host.contains(renderer.domElement)) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [cutaway, erupting]);

  return (
    <div className="scene-wrap">
      <div className="scene" ref={mountRef} />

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
        Modelo ilustrativo, não representa uma previsão real de atividade vulcânica.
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
      question: "Que tipo de vulcão é o Etna?",
      answers: ["Vulcão-escudo", "Caldeira", "Estratovulcão", "Vulcão extinto"],
      correct: 2,
      explanation: "O Etna é um estratovulcão complexo."
    },
    {
      question: "Qual é a rocha mais frequentemente associada às lavas do Etna?",
      answers: ["Granito", "Calcário", "Mármore", "Basalto"],
      correct: 3,
      explanation: "As lavas do Etna são frequentemente basálticas."
    },
    {
      question: "O que é o magma?",
      answers: [
        "Rocha fundida no interior da Terra",
        "Rocha sedimentar",
        "Água subterrânea",
        "Cinza vulcânica"
      ],
      correct: 0,
      explanation: "O magma é uma mistura de materiais rochosos fundidos, cristais e gases no interior da Terra."
    },
    {
      question: "Que instituição científica monitoriza a atividade do Etna?",
      answers: [
        "UNESCO",
        "INGV",
        "NASA",
        "OMS"
      ],
      correct: 1,
      explanation: "O INGV, através do Observatório Etneo, acompanha a atividade vulcânica."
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


export default function App() {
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
          <span>
            ETNA
            <small>ENTRE O FOGO E A TERRA</small>
          </span>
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
          <div className="hero-bg" />

          <div className="hero-content">
            <div className="eyebrow">
              <span className="live-dot" />
              UM GIGANTE VIVO NO MEDITERRÂNEO
            </div>

            <h1>
              Onde a Terra
              <br />
              <em>respira fogo.</em>
            </h1>

            <p>
              Uma viagem ao Monte Etna: descobre a força que molda
              a paisagem, transforma territórios e revela a dinâmica
              do interior da Terra.
            </p>

            <div className="hero-actions">
              <button
                className="control-primary"
                onClick={() => go("vulcao")}
              >
                Começar a explorar <ArrowUpRight size={17} />
              </button>

              <button
                className="text-button"
                onClick={() => go("simulacao")}
              >
                Ver simulação <ArrowDown size={16} />
              </button>
            </div>

            <div className="hero-meta">
              <span><Globe2 size={15} /> Sicília, Itália</span>
              <span><Mountain size={15} /> Estratovulcão ativo</span>
            </div>
          </div>

          <div className="hero-caption">
            37°45′ N&nbsp; 14°59′ E — MEDITERRÂNEO
          </div>
        </section>

        <section className="intro-strip">
          <div>
            <span className="eyebrow">01 / CONTEXTO</span>
            <h2>
              Um laboratório natural
              <br />
              em constante transformação.
            </h2>
          </div>

          <p>
            O Etna é um dos vulcões mais ativos do mundo.
            A sua atividade permite observar processos geológicos
            que ajudam a compreender a dinâmica interna do planeta.
          </p>
        </section>

        <section id="vulcao" className="section two-col">
          <div className="section-copy">
            <span className="eyebrow">02 / CONHECER O ETNA</span>

            <h2>
              Uma montanha.
              <br />
              <em>Muitas histórias.</em>
            </h2>

            <p>
              O Monte Etna ergue-se na costa oriental da Sicília,
              junto à cidade de Catânia. A sua estrutura resulta
              da acumulação de materiais vulcânicos emitidos
              ao longo de milhares de anos.
            </p>

            <div className="facts">
              <div><strong>Itália</strong><span>Localização</span></div>
              <div><strong>Ativo</strong><span>Estado vulcânico</span></div>
              <div><strong>Complexo</strong><span>Sistema vulcânico</span></div>
            </div>

            <p className="small-note">
              A altitude do cume pode variar ao longo do tempo,
              devido à atividade eruptiva e a alterações na morfologia.
            </p>
          </div>

          <div className="image-card">
            <img
              src="https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1100&q=85"
              alt="Paisagem montanhosa"
            />
            <div className="image-caption">PAISAGEM MONTANHOSA</div>
          </div>
        </section>

        <section id="erupcoes" className="section dark-section">
          <div className="section-heading">
            <span className="eyebrow">03 / ATIVIDADE ERUPTIVA</span>
            <h2>O vulcão em <em>movimento.</em></h2>
            <p>
              As erupções do Etna podem apresentar diferentes
              características. A emissão de lava, gases e materiais
              piroclásticos depende das condições do sistema magmático.
            </p>
          </div>

          <div className="eruption-grid">
            <article>
              <span className="number">01</span>
              <Flame />
              <h3>Emissão de lava</h3>
              <p>
                O magma chega à superfície e pode escoar pelas
                vertentes, formando novas rochas vulcânicas.
              </p>
            </article>

            <article>
              <span className="number">02</span>
              <Activity />
              <h3>Explosões e cinzas</h3>
              <p>
                Algumas fases eruptivas projetam fragmentos
                e cinzas para a atmosfera.
              </p>
            </article>

            <article>
              <span className="number">03</span>
              <ShieldCheck />
              <h3>Monitorização</h3>
              <p>
                As equipas científicas acompanham a atividade
                e comunicam informação às autoridades.
              </p>
            </article>
          </div>
        </section>

        <section id="simulacao" className="section simulation-section">
          <div className="section-heading">
            <span className="eyebrow">04 / EXPERIÊNCIA INTERATIVA</span>
            <h2>Explora o <em>Etna em 3D.</em></h2>
            <p>
              Observa a estrutura esquemática e experimenta ativar
              uma animação ilustrativa de erupção.
            </p>
          </div>

          <VolcanoScene />
        </section>

        <section id="explorar" className="section explore-section">
          <div className="section-heading">
            <span className="eyebrow">05 / TESTA O TEU CONHECIMENTO</span>
            <h2>Aprender também é <em>explorar.</em></h2>
            <p>
              Responde ao quiz e distingue factos de ideias erradas
              sobre o vulcão.
            </p>
          </div>

          <div className="activities">
  <div className="quiz-activity">
    <div className="activity-title">
      <BookOpen />
      <div>
        <span className="eyebrow">ATIVIDADE INTERATIVA</span>
        <h3>Quiz do Etna</h3>
      </div>
    </div>

    <Quiz />
  </div>
</div>

            <div className="myth-box">
              <div className="activity-title">
                <Activity />
                <div>
                  <span className="eyebrow">ATIVIDADE 02</span>
                  <h3>Mito ou Verdade?</h3>
                </div>
              </div>

              {mythsList.map((item, index) => (
                <div className="myth-item" key={item.statement}>
                  <p>{item.statement}</p>

                  <div className="myth-buttons">
                    <button
                      className={myths[index] === "Verdadeiro" ? "selected" : ""}
                      onClick={() => setMyths(value => ({
                        ...value,
                        [index]: "Verdadeiro"
                      }))}
                    >
                      Verdadeiro
                    </button>

                    <button
                      className={myths[index] === "Falso" ? "selected" : ""}
                      onClick={() => setMyths(value => ({
                        ...value,
                        [index]: "Falso"
                      }))}
                    >
                      Falso
                    </button>
                  </div>

                  {myths[index] && (
                    <small className={
                      (myths[index] === "Verdadeiro") === item.truth
                        ? "feedback good"
                        : "feedback bad"
                    }>
                      {(myths[index] === "Verdadeiro") === item.truth
                        ? "Certo! "
                        : "Não é bem assim. "}
                      {item.explanation}
                    </small>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="fontes" className="section sources-section">
          <span className="eyebrow">06 / SABER MAIS</span>
          <h2>Conhecimento com <em>fontes.</em></h2>

          <p>
            Consulta instituições científicas e organismos oficiais
            para aprofundar o tema.
          </p>

          <div className="source-links">
            <a href="https://www.ct.ingv.it/" target="_blank" rel="noreferrer">
              INGV — Observatório Etneo <ArrowUpRight />
            </a>
            <a href="https://www.protezionecivile.gov.it/" target="_blank" rel="noreferrer">
              Proteção Civil Italiana <ArrowUpRight />
            </a>
            <a href="https://volcano.si.edu/" target="_blank" rel="noreferrer">
              Smithsonian — Global Volcanism Program <ArrowUpRight />
            </a>
            <a href="https://www.unesco.org/" target="_blank" rel="noreferrer">
              UNESCO <ArrowUpRight />
            </a>
          </div>

          <p className="disclaimer">
            Conteúdo introdutório para fins educativos.
            Para informação atualizada sobre atividade vulcânica
            e segurança, consulta sempre as autoridades competentes.
          </p>
        </section>
      </main>

      <footer>
        <a className="brand" href="#inicio">
          <span className="brand-mark"><Flame size={18} /></span>
          <span>ETNA<small>ENTRE O FOGO E A TERRA</small></span>
        </a>

        <span>Projeto educativo · 2026</span>

        <button onClick={() => go("inicio")}>Voltar ao topo ↑</button>
      </footer>
    </div>
  );
}
