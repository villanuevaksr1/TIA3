// ===== MODELO =====
const Modelo = {
  productos: JSON.parse(localStorage.getItem("productos") || "[]"),
  guardar() { localStorage.setItem("productos", JSON.stringify(this.productos)); },
  agregar(p) { this.productos.push(p); this.guardar(); },
  editar(i, p) { this.productos[i] = p; this.guardar(); },
  eliminar(i) { this.productos.splice(i,1); this.guardar(); },
  eliminarTodo() { this.productos = []; this.guardar(); }
};

// ===== VISTA =====
const Vista = {
  cuerpo: document.querySelector("#tabla-productos tbody"),
  contador: document.getElementById("contador"),
  total: document.getElementById("total"),

  mostrar(lista) {
    if (lista.length === 0) {
      this.cuerpo.innerHTML = `<tr><td colspan="6">No hay productos.</td></tr>`;
      this.contador.textContent = 0;
      this.total.textContent = "0.00";
      return;
    }

  this.cuerpo.innerHTML = lista.map((p, i) => `
  <tr>
    <td>${p.nombre}</td>
    <td>${p.categoria}</td>
    <td>$${p.precio.toFixed(2)}</td>
    <td>${p.cantidad}</td>
    <td>$${(p.precio * p.cantidad).toFixed(2)}</td>
    <td>
      <button class="btn-editar" onclick="Controlador.empezarEdicion(${i})">Editar</button>
      <button class="btn-eliminar" onclick="Controlador.eliminar(${i})">Eliminar</button>
    </td>
  </tr>`).join("");


    this.contador.textContent = lista.length;
    this.total.textContent = lista.reduce((s, p) => s + p.precio * p.cantidad, 0).toFixed(2);
  }
};

// ===== CONTROLADOR =====
const Controlador = {
  indiceEditando: null,

  init() {
    this.form = document.getElementById("formulario-producto");
    this.ordenar = document.getElementById("ordenar");
    this.buscar = document.getElementById("buscar");
    this.btnCancelar = document.getElementById("btn-cancelar");
    this.btnGuardar = document.getElementById("btn-guardar");

    this.form.onsubmit = e => {
      e.preventDefault();
      const p = {
        nombre: document.getElementById("producto-nombre").value.trim(),
        categoria: document.getElementById("producto-categoria").value.trim(),
        precio: Number(document.getElementById("producto-precio").value),
        cantidad: Number(document.getElementById("producto-cantidad").value)
      };
      if (!p.nombre) return;

      if (this.indiceEditando !== null) {
        Modelo.editar(this.indiceEditando, p);
        this.indiceEditando = null;
        this.btnGuardar.textContent = "Añadir producto";
        this.btnCancelar.classList.add("oculto");
      } else {
        Modelo.agregar(p);
      }

      this.form.reset();
      this.actualizar();
    };

    this.btnCancelar.onclick = () => {
      this.indiceEditando = null;
      this.form.reset();
      this.btnGuardar.textContent = "Añadir producto";
      this.btnCancelar.classList.add("oculto");
    };

    document.getElementById("btn-borrar-todo").onclick = () => {
      if (confirm("¿Borrar todo el inventario?")) {
        Modelo.eliminarTodo();
        this.actualizar();
      }
    };

    this.ordenar.onchange = () => this.actualizar();
    this.buscar.oninput = () => this.actualizar();

    this.actualizar();
  },

  actualizar() {
    let lista = [...Modelo.productos];
    const q = this.buscar.value.toLowerCase();
    if (q) lista = lista.filter(p =>
      p.nombre.toLowerCase().includes(q) ||
      p.categoria.toLowerCase().includes(q)
    );

    switch (this.ordenar.value) {
      case "nombre": lista.sort((a,b)=>a.nombre.localeCompare(b.nombre)); break;
      case "categoria": lista.sort((a,b)=>a.categoria.localeCompare(b.categoria)); break;
      case "precio-asc": lista.sort((a,b)=>a.precio-b.precio); break;
      case "precio-desc": lista.sort((a,b)=>b.precio-a.precio); break;
      case "cantidad": lista.sort((a,b)=>a.cantidad-b.cantidad); break;
    }

    Vista.mostrar(lista);
  },

  empezarEdicion(i) {
    const p = Modelo.productos[i];
    document.getElementById("producto-nombre").value = p.nombre;
    document.getElementById("producto-categoria").value = p.categoria;
    document.getElementById("producto-precio").value = p.precio;
    document.getElementById("producto-cantidad").value = p.cantidad;
    this.indiceEditando = i;
    this.btnGuardar.textContent = "Guardar cambios";
    this.btnCancelar.classList.remove("oculto");
  },

  eliminar(i) {
    Modelo.eliminar(i);
    this.actualizar();
  }
};

Controlador.init();
