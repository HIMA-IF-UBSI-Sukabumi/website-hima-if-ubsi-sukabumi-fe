"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { HiPlay, HiArrowPath } from "react-icons/hi2";

type GamePhase = "idle" | "playing" | "gameover";

type Obstacle = {
    x: number;
    width: number;
    height: number;
    kind: "server" | "bug" | "cone";
};

const HIGH_SCORE_KEY = "himaif-maintenance-runner-hi";
const LOGICAL_HEIGHT = 180;
const GROUND_Y = 148;
const PLAYER_X = 48;
const PLAYER_W = 28;
const PLAYER_H = 34;
const GRAVITY = 1580;
const JUMP_VELOCITY = -560;
const BASE_SPEED = 240;
const MAX_SPEED = 520;

const COLOR_PRIMARY = "#2c2f91";
const COLOR_SECONDARY = "#6f7796";
const COLOR_BLACK = "#2b292b";
const COLOR_GROUND = "#c7ccd6";
const COLOR_CLOUD = "#e4e7ee";
const COLOR_SURFACE = "#ffffff";

function readHighScore(): number {
    if (typeof window === "undefined") return 0;
    try {
        const raw = window.localStorage.getItem(HIGH_SCORE_KEY);
        const parsed = raw ? Number.parseInt(raw, 10) : 0;
        return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    } catch {
        return 0;
    }
}

function saveHighScore(score: number) {
    try {
        window.localStorage.setItem(HIGH_SCORE_KEY, String(score));
    } catch {
        // Ignore storage restrictions
    }
}

export default function MaintenanceRunner() {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const rafRef = useRef<number | null>(null);
    const lastTimeRef = useRef<number>(0);

    const widthRef = useRef<number>(520);
    const phaseRef = useRef<GamePhase>("idle");
    const playerYRef = useRef<number>(GROUND_Y - PLAYER_H);
    const playerVyRef = useRef<number>(0);
    const legTickRef = useRef<number>(0);
    const groundOffsetRef = useRef<number>(0);
    const obstaclesRef = useRef<Obstacle[]>([]);
    const spawnTimerRef = useRef<number>(1.2);
    const scoreRef = useRef<number>(0);
    const speedRef = useRef<number>(BASE_SPEED);

    const [phase, setPhase] = useState<GamePhase>("idle");
    const [score, setScore] = useState<number>(0);
    const [highScore, setHighScore] = useState<number>(0);
    const [reducedMotion, setReducedMotion] = useState<boolean>(false);

    useEffect(() => {
        const hi = readHighScore();
        const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
        const raf = window.requestAnimationFrame(() => {
            setHighScore(hi);
            setReducedMotion(mq.matches);
        });
        const onChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
        mq.addEventListener("change", onChange);
        return () => {
            window.cancelAnimationFrame(raf);
            mq.removeEventListener("change", onChange);
        };
    }, []);

    const drawFrame = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const w = widthRef.current;
        ctx.clearRect(0, 0, w, LOGICAL_HEIGHT);

        ctx.fillStyle = COLOR_SURFACE;
        ctx.fillRect(0, 0, w, LOGICAL_HEIGHT);

        // Minimal background horizon blocks (campus skyline silhouette)
        ctx.fillStyle = COLOR_CLOUD;
        const scroll = groundOffsetRef.current * 0.25;
        for (let i = 0; i < 6; i++) {
            const x = ((i * 140 - (scroll % 140) + w + 140) % (w + 140)) - 70;
            ctx.fillRect(x, 38 + (i % 3) * 14, 34 + (i % 2) * 12, 8);
        }

        // Ground line
        ctx.fillStyle = COLOR_GROUND;
        ctx.fillRect(0, GROUND_Y, w, 2);

        // Ground pebbles
        for (let i = 0; i < 16; i++) {
            const px = ((i * 48 - (groundOffsetRef.current % 48) + w + 48) % (w + 48)) - 24;
            ctx.fillRect(px, GROUND_Y + 8 + (i % 2) * 5, (i % 3 === 0 ? 10 : 5), 2);
        }

        // Player (stylized HIMA-IF cube bot runner)
        const py = playerYRef.current;
        ctx.fillStyle = COLOR_PRIMARY;
        ctx.beginPath();
        ctx.roundRect(PLAYER_X, py, PLAYER_W, PLAYER_H - 6, 6);
        ctx.fill();

        // Visor
        ctx.fillStyle = COLOR_SURFACE;
        ctx.fillRect(PLAYER_X + 14, py + 7, 10, 6);
        ctx.fillStyle = COLOR_BLACK;
        ctx.fillRect(PLAYER_X + 20, py + 9, 3, 3);

        // Small antenna
        ctx.fillStyle = COLOR_SECONDARY;
        ctx.fillRect(PLAYER_X + 11, py - 6, 3, 6);
        ctx.fillRect(PLAYER_X + 9, py - 8, 7, 3);

        // Legs (simple running step)
        ctx.fillStyle = COLOR_BLACK;
        const isGrounded = py >= GROUND_Y - PLAYER_H - 0.5;
        const stride = phaseRef.current === "playing" && isGrounded ? Math.floor(legTickRef.current) % 2 : 0;
        if (stride === 0) {
            ctx.fillRect(PLAYER_X + 5, py + PLAYER_H - 6, 6, 6);
            ctx.fillRect(PLAYER_X + 17, py + PLAYER_H - 9, 6, 9);
        } else {
            ctx.fillRect(PLAYER_X + 5, py + PLAYER_H - 9, 6, 9);
            ctx.fillRect(PLAYER_X + 17, py + PLAYER_H - 6, 6, 6);
        }

        // Obstacles
        for (const obs of obstaclesRef.current) {
            const oy = GROUND_Y - obs.height;
            if (obs.kind === "server") {
                ctx.fillStyle = COLOR_BLACK;
                ctx.beginPath();
                ctx.roundRect(obs.x, oy, obs.width, obs.height, 4);
                ctx.fill();
                ctx.fillStyle = COLOR_SURFACE;
                ctx.fillRect(obs.x + 5, oy + 7, obs.width - 10, 3);
                ctx.fillRect(obs.x + 5, oy + 14, obs.width - 10, 3);
            } else if (obs.kind === "bug") {
                ctx.fillStyle = "#b91c1c";
                ctx.beginPath();
                ctx.roundRect(obs.x, oy + 4, obs.width, obs.height - 4, 8);
                ctx.fill();
                ctx.fillStyle = COLOR_BLACK;
                ctx.fillRect(obs.x - 3, oy + 10, 4, 2);
                ctx.fillRect(obs.x + obs.width - 1, oy + 10, 4, 2);
                ctx.fillRect(obs.x - 3, oy + 18, 4, 2);
                ctx.fillRect(obs.x + obs.width - 1, oy + 18, 4, 2);
            } else {
                ctx.fillStyle = "#d97706";
                ctx.beginPath();
                ctx.moveTo(obs.x + obs.width / 2, oy);
                ctx.lineTo(obs.x + obs.width, GROUND_Y);
                ctx.lineTo(obs.x, GROUND_Y);
                ctx.closePath();
                ctx.fill();
                ctx.fillStyle = COLOR_SURFACE;
                ctx.fillRect(obs.x + obs.width * 0.28, oy + obs.height * 0.55, obs.width * 0.44, 4);
            }
        }
    }, []);

    const stopLoop = useCallback(() => {
        if (rafRef.current !== null) {
            window.cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
        }
    }, []);

    const endGame = useCallback(() => {
        stopLoop();
        phaseRef.current = "gameover";
        setPhase("gameover");
        const finalScore = Math.floor(scoreRef.current);
        setScore(finalScore);
        setHighScore((prev) => {
            if (finalScore > prev) {
                saveHighScore(finalScore);
                return finalScore;
            }
            return prev;
        });
        drawFrame();
    }, [drawFrame, stopLoop]);

    const startGame = useCallback(() => {
        if (reducedMotion) return;
        stopLoop();
        playerYRef.current = GROUND_Y - PLAYER_H;
        playerVyRef.current = 0;
        obstaclesRef.current = [];
        spawnTimerRef.current = 1.05;
        scoreRef.current = 0;
        speedRef.current = BASE_SPEED;
        phaseRef.current = "playing";
        setScore(0);
        setPhase("playing");
        lastTimeRef.current = window.performance.now();
        drawFrame();

        const tick = (now: number) => {
            if (phaseRef.current !== "playing") return;

            const rawDt = (now - lastTimeRef.current) / 1000;
            lastTimeRef.current = now;
            const dt = Math.min(rawDt, 0.05);

            speedRef.current = Math.min(MAX_SPEED, BASE_SPEED + scoreRef.current * 1.4);
            const speed = speedRef.current;

            groundOffsetRef.current += speed * dt;
            legTickRef.current += dt * 11;

            playerVyRef.current += GRAVITY * dt;
            playerYRef.current += playerVyRef.current * dt;
            if (playerYRef.current >= GROUND_Y - PLAYER_H) {
                playerYRef.current = GROUND_Y - PLAYER_H;
                playerVyRef.current = 0;
            }

            spawnTimerRef.current -= dt;
            if (spawnTimerRef.current <= 0) {
                const kinds: Obstacle["kind"][] = ["server", "bug", "cone"];
                const kind = kinds[Math.floor(Math.random() * kinds.length)];
                const width = kind === "server" ? 22 : kind === "bug" ? 24 : 26;
                const height = kind === "server" ? 36 : kind === "bug" ? 26 : 30;

                obstaclesRef.current = [
                    ...obstaclesRef.current,
                    {
                        x: widthRef.current + 12,
                        width,
                        height,
                        kind,
                    },
                ];

                const minGap = Math.max(0.82, 1.45 - (speed - BASE_SPEED) / 550);
                spawnTimerRef.current = minGap + Math.random() * 0.65;
            }

            const pLeft = PLAYER_X + 5;
            const pRight = PLAYER_X + PLAYER_W - 5;
            const pTop = playerYRef.current + 5;
            const pBottom = playerYRef.current + PLAYER_H - 2;

            const nextObstacles: Obstacle[] = [];
            for (const obs of obstaclesRef.current) {
                const movedX = obs.x - speed * dt;
                if (movedX + obs.width < -10) continue;

                const movedObs: Obstacle = { ...obs, x: movedX };
                const oLeft = movedObs.x + 3;
                const oRight = movedObs.x + movedObs.width - 3;
                const oTop = GROUND_Y - movedObs.height + 3;
                const oBottom = GROUND_Y;

                const hit =
                    pRight > oLeft &&
                    pLeft < oRight &&
                    pBottom > oTop &&
                    pTop < oBottom;

                if (hit) {
                    obstaclesRef.current = [...nextObstacles, movedObs];
                    endGame();
                    return;
                }
                nextObstacles.push(movedObs);
            }
            obstaclesRef.current = nextObstacles;

            const prevScore = Math.floor(scoreRef.current);
            scoreRef.current += dt * 12;
            const rounded = Math.floor(scoreRef.current);
            if (rounded !== prevScore) {
                setScore(rounded);
            }

            drawFrame();
            rafRef.current = window.requestAnimationFrame(tick);
        };

        rafRef.current = window.requestAnimationFrame(tick);
    }, [drawFrame, endGame, reducedMotion, stopLoop]);

    const jump = useCallback(() => {
        if (phaseRef.current === "idle" || phaseRef.current === "gameover") {
            startGame();
            return;
        }
        if (playerYRef.current >= GROUND_Y - PLAYER_H - 1) {
            playerVyRef.current = JUMP_VELOCITY;
        }
    }, [startGame]);

    // Resize canvas cleanly with devicePixelRatio
    useEffect(() => {
        const container = containerRef.current;
        const canvas = canvasRef.current;
        if (!container || !canvas) return;

        const resize = () => {
            const width = Math.max(260, Math.floor(container.clientWidth));
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            widthRef.current = width;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(LOGICAL_HEIGHT * dpr);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${LOGICAL_HEIGHT}px`;
            const ctx = canvas.getContext("2d");
            if (ctx) {
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            }
            drawFrame();
        };

        resize();
        const observer = new ResizeObserver(resize);
        observer.observe(container);
        return () => observer.disconnect();
    }, [drawFrame]);

    // Auto-pause when tab loses visibility
    useEffect(() => {
        const onVisibility = () => {
            if (document.hidden && phaseRef.current === "playing") {
                stopLoop();
                phaseRef.current = "gameover";
                setPhase("gameover");
                drawFrame();
            }
        };
        document.addEventListener("visibilitychange", onVisibility);
        return () => {
            document.removeEventListener("visibilitychange", onVisibility);
            stopLoop();
        };
    }, [drawFrame, stopLoop]);

    // Keyboard controls when active or focused
    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.code === "Space" || event.code === "ArrowUp") {
            event.preventDefault();
            jump();
        } else if (event.key.toLowerCase() === "r" && phaseRef.current !== "playing") {
            event.preventDefault();
            startGame();
        }
    };

    if (reducedMotion) {
        return (
            <div className="rounded-2xl border border-gray-200 bg-white p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-black/75">
                    Maintenance Runner
                </p>
                <p className="mt-2 text-sm text-black/75 leading-relaxed">
                    Mini-game dimatikan karena pengaturan perangkat kamu mengaktifkan pengurangan gerakan (reduced motion).
                </p>
            </div>
        );
    }

    return (
        <div
            ref={containerRef}
            tabIndex={0}
            onKeyDown={handleKeyDown}
            aria-label="Permainan Maintenance Runner. Tekan Space atau ketuk area permainan untuk melompat."
            className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
            <div className="flex items-center justify-between gap-3 mb-3">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-black/75">
                        Maintenance Runner
                    </p>
                    <p className="text-xs text-black/65">
                        Tekan Space / ketuk area untuk lompat
                    </p>
                </div>
                <div className="text-right tabular-nums">
                    <p className="text-[11px] font-medium text-black/70">
                        HI {String(highScore).padStart(4, "0")}
                    </p>
                    <p className="font-archivo text-lg text-primary leading-tight">
                        {String(score).padStart(4, "0")}
                    </p>
                </div>
            </div>

            <div className="relative overflow-hidden rounded-xl border border-gray-200 bg-white">
                <canvas
                    ref={canvasRef}
                    onClick={jump}
                    className="block w-full touch-manipulation cursor-pointer select-none"
                />

                {phase !== "playing" && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/85 px-4 text-center">
                        {phase === "gameover" && (
                            <p className="text-sm font-semibold text-black">
                                Tabrak rintangan. Skor kamu{" "}
                                <span className="font-archivo text-primary">{score}</span>.
                            </p>
                        )}
                        <button
                            type="button"
                            onClick={startGame}
                            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 active:scale-[0.98] transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        >
                            {phase === "gameover" ? (
                                <>
                                    <HiArrowPath className="w-4 h-4" aria-hidden="true" />
                                    <span>Main Lagi</span>
                                </>
                            ) : (
                                <>
                                    <HiPlay className="w-4 h-4" aria-hidden="true" />
                                    <span>Mulai Main</span>
                                </>
                            )}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
