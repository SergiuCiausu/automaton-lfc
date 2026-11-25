import java.io.*;
import java.util.*;

class Transition {
    private String st_start;
    private char symbol;
    private String st_end;

    Transition(String st_start, char symbol, String st_end) {
        this.st_start = st_start;
        this.symbol = symbol;
        this.st_end = st_end;
    }

    String getStStart() { return this.st_start; }
    char getSymbol()    { return this.symbol; }
    String getStEnd()   { return this.st_end; }
}

class TransitionList {
    private ArrayList<Transition> list = new ArrayList<Transition>();

    void addTransition(Transition t) { this.list.add(t); }

    ArrayList<Transition> getList() { return this.list; }

    Transition findTransition(String st_start, char symbol) {
        for (int i = 0; i < this.list.size(); i++) {
            Transition tr = this.list.get(i);
            if (tr.getStStart().equals(st_start) && tr.getSymbol() == symbol)
                return tr;
        }
        return null;
    }
}

class Automaton {
    private String initial_state;
    private String[] final_states;
    private TransitionList tr_list;

    Automaton(String filename) throws Exception {
        BufferedReader buf = new BufferedReader(new FileReader(filename));
        this.initial_state = buf.readLine().trim();
        String final_states_str = buf.readLine().trim();
        this.final_states = final_states_str.split(" ");
        this.tr_list = new TransitionList();
        while (true) {
            String line = buf.readLine();
            if (line != null) {
                line = line.trim();
                if (line.isEmpty()) continue;
                String tbl[] = line.split(" ");
                Transition tr = new Transition(tbl[0], tbl[1].charAt(0), tbl[2]);
                this.tr_list.addTransition(tr);
            } else break;
        }
        buf.close();
    }

    Boolean analyze(String word) {
        String current = this.initial_state;
        for (int i = 0; i < word.length(); i++) {
            Transition tr = this.tr_list.findTransition(current, word.charAt(i));
            if (tr == null)
                return false;
            current = tr.getStEnd();
        }
        for (String f : this.final_states) {
            if (f.equals(current))
                return true;
        }
        return false;
    }

    void displayDFA() {
        System.out.println("Initial state: " + this.initial_state);
        System.out.println("Final states: " + String.join(", ", this.final_states));
        System.out.println("Transitions:");
        for (Transition tr : this.tr_list.getList()) {
            System.out.println("  delta(" + tr.getStStart() + ", " + tr.getSymbol()
                    + ") = " + tr.getStEnd());
        }
    }

    public static void main(String[] args) throws Exception {
        Automaton a = new Automaton(args.length > 0 ? args[0] : "dfa.txt");
        a.displayDFA();
        Scanner sc = new Scanner(System.in);
        System.out.print("Word: ");
        while (sc.hasNextLine()) {
            String w = sc.nextLine().trim();
            System.out.println(a.analyze(w) ? "Accepted" : "Rejected");
            System.out.print("Word: ");
        }
    }
}
