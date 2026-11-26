import * as fs from "fs";
import * as readline from "readline";

class Transition {
    constructor(
        private readonly stStart: string,
        private readonly symbol: string,
        private readonly stEnd: string,
    ) {}

    getStStart(): string { return this.stStart; }
    getSymbol(): string  { return this.symbol; }
    getStEnd(): string   { return this.stEnd; }
}

class TransitionList {
    private list: Transition[] = [];

    addTransition(t: Transition): void { this.list.push(t); }

    getList(): Transition[] { return this.list; }

    findTransition(stStart: string, symbol: string): Transition | null {
        for (const tr of this.list) {
            if (tr.getStStart() === stStart && tr.getSymbol() === symbol)
                return tr;
        }
        return null;
    }
}

class Automaton {
    private initialState: string;
    private finalStates: string[];
    private trList: TransitionList;

    constructor(filename: string) {
        const lines = fs.readFileSync(filename, "utf8").split(/\r?\n/);
        this.initialState = lines[0].trim();
        this.finalStates = lines[1].trim().split(/\s+/);
        this.trList = new TransitionList();
        for (let i = 2; i < lines.length; i++) {
            const line = lines[i].trim();
            if (line === "") continue;
            const tbl = line.split(/\s+/);
            this.trList.addTransition(new Transition(tbl[0], tbl[1].charAt(0), tbl[2]));
        }
    }

    analyze(word: string): boolean {
        let current = this.initialState;
        for (const ch of word) {
            const tr = this.trList.findTransition(current, ch);
            if (tr === null)
                return false;
            current = tr.getStEnd();
        }
        return this.finalStates.includes(current);
    }

    passesThrough(word: string, state: string): boolean {
        let current = this.initialState;
        if (current === state)
            return true;
        for (const ch of word) {
            const tr = this.trList.findTransition(current, ch);
            if (tr === null)
                return false;
            current = tr.getStEnd();
            if (current === state)
                return true;
        }
        return false;
    }

    displayDFA(): void {
        console.log("Stare initiala: " + this.initialState);
        console.log("Stare finala: " + this.finalStates.join(", "));
        console.log("Tranzitii:");
        for (const tr of this.trList.getList()) {
            console.log(`  delta(${tr.getStStart()}, ${tr.getSymbol()}) = ${tr.getStEnd()}`);
        }
    }
}

function main(): void {
    const a = new Automaton(process.argv[2] ?? "dfa.txt");
    a.displayDFA();

    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    const ask = (): void => {
        rl.question("Cuvant: ", (wordLine: string) => {
            const word = wordLine.trim();
            rl.question("Stare: ", (stateLine: string) => {
                const state = stateLine.trim();
                console.log(a.passesThrough(word, state)
                    ? `Cuvantul trece prin starea ${state}`
                    : `Cuvantul nu trece prin starea ${state}`);
                ask();
            });
        });
    };
    ask();
}

main();
