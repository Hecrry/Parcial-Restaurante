import { useCallback, useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../../firebase/config.js";
import MenuDisponible from "../MenuDisponible/MenuDisponible";
import "./OrdenPedido.css";

// AJUSTA: nombre exacto de tu colección de pedidos en Firebase
const COLECCION_PEDIDOS = "pedidos";

/**
 * OrdenarPedido
 *  - Muestra MenuDisponible, donde se seleccionan los platos y se ve el total.
 *  - Recibe la selección por onCambiarOrden.
 *  - Al confirmar, guarda el pedido en la colección de pedidos.
 */
export default function OrdenarPedido() {
  const [cliente, setCliente] = useState("");
  const [orden, setOrden] = useState([]);
  const [total, setTotal] = useState(0);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  // Al cambiar esta clave, MenuDisponible se reinicia (selección vacía)
  const [claveMenu, setClaveMenu] = useState(0);

  // Recibe lo que el usuario va seleccionando en MenuDisponible
  const actualizarOrden = useCallback((nuevaOrden, nuevoTotal) => {
    setOrden(nuevaOrden);
    setTotal(nuevoTotal);
    if (nuevaOrden.length > 0) setMensaje("");
  }, []);

  const confirmarPedido = async () => {
    if (cliente.trim() === "") {
      setMensaje("Escribe el nombre del cliente.");
      return;
    }
    if (orden.length === 0) {
      setMensaje("Selecciona al menos un plato antes de confirmar.");
      return;
    }

    setGuardando(true);

    const items = [];
    orden.forEach((item) => {
      items.push({
        platoId: item.platoId,
        nombre: item.nombre,
        precio: item.precio,
        cantidad: item.cantidad,
        subtotal: item.precio * item.cantidad,
      });
    });

    await addDoc(collection(db, COLECCION_PEDIDOS), {
      cliente: cliente.trim(),
      items,
      total,
      fecha: serverTimestamp(),
      estado: "pendiente",
    });

    setGuardando(false);
    setMensaje("¡Pedido guardado!");
    setCliente("");
    setClaveMenu((c) => c + 1); // limpia la selección para un pedido nuevo
  };

  return (
    <div className="ordenar-pedido">
      <h1>Ordenar pedido</h1>

      <label className="pedido-label" htmlFor="cliente">
        Nombre del cliente
      </label>
      <input
        id="cliente"
        type="text"
        className="pedido-input"
        placeholder="Ej: Juan Pérez"
        value={cliente}
        onChange={(e) => setCliente(e.target.value)}
      />

      <MenuDisponible key={claveMenu} onCambiarOrden={actualizarOrden} />

      <button
        type="button"
        className="pedido-boton"
        onClick={confirmarPedido}
        disabled={guardando || orden.length === 0 || cliente.trim() === ""}
      >
        {guardando ? "Guardando..." : "Confirmar pedido"}
      </button>

      {mensaje && <p className="pedido-mensaje">{mensaje}</p>}
    </div>
  );
}
