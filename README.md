# Graphiler

## 1. What the Project Is

**Graphiler** (Graph-compiler) is a visual DAG-to-Python compiler that lets users design mathematical computation graphs—called **schemas**—in an interactive node-based editor and compile them into executable **PyTorch** (`model.py` and `train.py`) code.

Built around a **two-schema workflow**, Graphiler separates model inference from training logic:
- **Model Schema:** Defines the forward computation graph (`model.py`) for parameter loading/initialization and inference.
- **Training Schema:** Embeds the Model Schema as a read-only subflow and extends it with loss evaluation, automatic differentiation (`grad`), and parameter update rules (`train.py`).

Instead of heavy upfront static type checking, Graphiler follows a pragmatic **"run and check"** philosophy: lightweight structural validation is performed on the graph (such as detecting dangling edges), and the compiled Python scripts are executed in a sandboxed server environment with recursion depth and timeout limits.

---

## 2. How to Use the Project (End-to-End)

### Running Locally

1. **Start the Backend (Go Server):**
   ```bash
   cd Backend
   go run main.go
   ```
   The server starts on port `8080` by default (or the `PORT` environment variable).

2. **Start the Frontend (React + Vite):**
   ```bash
   cd Frontend
   npm install
   npm run dev
   ```
   Open the local dev URL (typically `http://localhost:5173`) in your browser. Optionally set `VITE_BACKEND_URL` if the backend is running on a non-default host/port.

### End-to-End Workflow

1. **Navigate via the Tab Bar:**
   Use the top `TabBar` to switch between **Dataset Page**, **Model Schema**, and **Training Schema**. Graph state is persisted in `sessionStorage` so switching tabs preserves your work.
2. **Build the Model Schema:**
   - Open the **Model Schema** tab.
   - Use the bottom `ToolBar` to spawn nodes across four categories:
     - **Math Nodes:** `MathNum`, `MathMatrix`
     - **Conditional Nodes:** `If Node`, `Else Node` (supports snapping/chaining conditional blocks together on the canvas)
     - **Data Nodes:** `Dataset`, `DataNum`, `DataMatrix`
     - **NumEx:** `NumEx`
   - Connect node handles to form your forward computation graph.
   - Use the top-left **Upload / Download** (`UploadDownload`) controls to export your graph as `schema.json` or import an existing JSON schema.
3. **Define the Training Schema:**
   - Switch to the **Training Schema** tab.
   - Your Model Schema appears automatically inside a read-only `model-schema-subflow` container.
   - Connect outputs from the model subflow to new nodes outside it to compute loss, gradients (`grad(loss, W)`), and parameter updates (e.g., `W = W - lr * grad(loss, W)`). Any `DataMatrix` or `DataNum` node receiving an update assignment is treated as a learnable parameter.
4. **Compile & Execute:**
   - Click the **Run** button (`Run` component) in the top-right panel to `POST` the schema JSON to the backend `/schemaToCode` endpoint.
   - The compiler validates the graph, generates `model.py` and `train.py`, and executes them in a sandboxed environment. Learned parameters are persisted to a single `weights.pt` file (`node_id -> tensor`) so `model.py` can load trained weights on subsequent inference runs.
5. **Preview Outputs:**
   - Use the **Dataset Page** tab (currently a work-in-progress placeholder) to inspect datasets and execution outputs.

---

## 3. Tech Stack Used

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, `@xyflow/react` (React Flow v12), CSS3, Browser `sessionStorage` |
| **Backend** | Go (1.26), Gin Web Framework (`github.com/gin-gonic/gin`), Gin CORS (`github.com/gin-contrib/cors`) |
| **Target Code / ML Runtime** | Python, PyTorch (`torch`, `torch.autograd.grad`, `weights.pt` serialization) |
| **Tooling & Deployment** | ESLint, Vite (`vite build` / Vercel-ready frontend), `PORT`-based Go server (Render-ready backend) |

---

## 4. Architecture

Graphiler is split into a client-side visual graph editor (**Frontend**) and a Go HTTP API & compiler (**Backend**) that translates visual schemas into PyTorch scripts.

```mermaid
flowchart LR
    subgraph Frontend ["Frontend (React + React Flow)"]
        TB["TabBar"]
        DP["DatasetPage"]
        MSP["ModelSchemaPage"]
        TSP["TrainingSchemaPage"]
        PS["usePersistedSchema (sessionStorage)"]
        TBar["ToolBar & Custom Nodes"]
        UD["UploadDownload (JSON)"]
        RunBtn["Run Button"]

        TB --> DP & MSP & TSP
        MSP <--> PS
        TSP <--> PS
        TBar --> MSP & TSP
        UD <--> MSP
        MSP --> RunBtn
    end

    subgraph Backend ["Backend (Go + Gin)"]
        Router["Gin Router & CORS (:8080)"]
        Handler["handlers.SchemaToCode (/schemaToCode)"]
        Val["utility.SchemaValidation"]
        Compiler["DAG-to-Python Compiler"]
        Sandbox["Sandboxed Python/PyTorch Runner"]

        Router --> Handler
        Handler --> Val
        Handler --> Compiler
        Compiler --> Sandbox
    end

    RunBtn -- "POST /schemaToCode (nodes, edges JSON)" --> Router
```

### Frontend Components

- **`App.jsx` & `TabBar`:** Manages top-level navigation (`pageIndex`) between the three primary views: `DatasetPage` (`0`), `ModelSchemaPage` (`1`), and `TrainingSchemaPage` (`2`).
- **`DatasetPage`:** Dedicated view for dataset management and output preview (currently a work-in-progress placeholder).
- **`ModelSchemaPage`:** Interactive React Flow canvas for constructing the inference graph. Includes custom node-snapping and chain normalization logic so conditional nodes (`IfNode`, `ElseNode`) and downstream blocks can snap into parent-child chains. Hosts `TabBar`, `ToolBar`, `UploadDownload`, and `Run`.
- **`TrainingSchemaPage`:** Interactive React Flow canvas that embeds the saved Model Schema via `useTrainingSchemaWithModelSubflow` inside a locked `model-schema-subflow` group node (`draggable: false`, `deletable: false`). Users add training-specific nodes outside the subflow and wire them to model outputs.
- **`usePersistedSchema.js`:** Custom React hooks (`usePersistedSchema` and `useTrainingSchemaWithModelSubflow`) that synchronize `nodes`, `edges`, and `nextId` with `sessionStorage` (`modelSchema` and `trainingSchema` keys) so tab switches retain graph edits.
- **`ToolBar` & `components/nodes/*`:** Spawns typed nodes (`DatasetNode`, `DataNumNode`, `DataMatrixNode`, `MathNumNode`, `MathMatrixNode`, `IfNode`, `ElseNode`, `NumExNode`) onto the active canvas.
- **`UploadDownload`:** Serializes the current `{ nodes, edges }` schema to `schema.json` for download or parses an uploaded `.json` file back into the canvas.
- **`Run`:** Sends the serialized schema JSON via `POST` to `${VITE_BACKEND_URL || 'http://localhost:8080'}/schemaToCode`.

### Backend Components

- **`main.go` (Go Server):** Initializes the Gin router, configures CORS for local Vite (`localhost:5173`, `127.0.0.1:5173`) and production (`https://graphiler.vercel.app`), registers `POST /schemaToCode`, and binds dynamically to `PORT` (default `8080`).
- **`handlers/schemaToCode.go` (`SchemaToCode`):** Entry point for compilation requests. Receives the schema JSON payload, invokes validation, and orchestrates code generation. *(Currently stubbed as a working endpoint while the full compiler pipeline is being implemented.)*
- **`utility/schemaValidation.go` (`SchemaValidation`):** Performs lightweight structural checks on the submitted graph (such as checking for dangling edges) before compilation. *(Currently a stub.)*
- **DAG-to-Python Compiler & Execution Pipeline (Design):**
  - **Hybrid Variable-Binding vs. Expression Nesting:** Maintains a `node_id -> variable_name | nested_expression` map. Data nodes (`DataMatrix`, `DataNum`) and fan-out nodes (`out_degree > 1`) are materialized as named variables (preserving tensor references and `requires_grad=True` for `torch.autograd.grad`), while single-edge nodes (`out_degree == 1`) are inlined as nested expressions. Sink nodes (`out_degree == 0`) form the output tuple.
  - **SCC Contraction for Cycles:** Strongly Connected Components (cycles/loops) are collapsed into a composite node so the outer graph can be topologically sorted, and each collapsed subgraph is emitted as a recursive Python function with boundary input/return mappings.
  - **Two-Script Output & `weights.pt`:** Generates `model.py` (loads `weights.pt` with `torch.load(..., weights_only=True, map_location="cpu")` and falls back to initializers) and `train.py` (evaluates loss before `torch.autograd.grad(outputs=loss, inputs=wrt, retain_graph=True)[0]`, updates parameters, and saves `{node_id: tensor}` to `weights.pt`).

---

## 5. Project Directory

```text
AI Builder Project/
├── Backend/                        # Go + Gin API server and schema compiler
│   ├── handlers/                   # HTTP route handlers (schemaToCode.go)
│   ├── utility/                    # Graph validation helpers (schemaValidation.go)
│   ├── go.mod                      # Go module definition and dependencies
│   ├── go.sum                      # Go dependency checksums
│   └── main.go                     # Server entrypoint, CORS setup, and route registration
├── Frontend/                       # React + Vite + React Flow web application
│   ├── dist/                       # Production build output generated by Vite
│   ├── public/                     # Static public assets (favicon.svg, icons.svg)
│   ├── src/                        # Frontend source code
│   │   ├── assets/                 # SVG icons used by UI buttons (run, upload, download)
│   │   ├── components/             # Reusable UI controls (TabBar, ToolBar, Run, UploadDownload)
│   │   │   └── nodes/              # Custom React Flow node components (Data, Math, Conditional, NumEx)
│   │   ├── hooks/                  # Custom hooks for sessionStorage persistence & training subflow
│   │   ├── pages/                  # Top-level views (DatasetPage, ModelSchemaPage, TrainingSchemaPage)
│   │   ├── styles/                 # CSS stylesheets organized by global, components, and pages
│   │   ├── App.jsx                 # Root component managing active page tab state
│   │   └── main.jsx                # React DOM entry point
│   ├── eslint.config.js            # ESLint configuration
│   ├── index.html                  # HTML entry template
│   ├── package.json                # Frontend scripts and npm dependencies
│   └── vite.config.js              # Vite bundler configuration
├── LICENSE                         # Project license
└── README.md                       # Project documentation
```
