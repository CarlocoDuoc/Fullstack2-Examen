export default function Nosotros() {
  return (
    <div className="container py-5" style={{ maxWidth: 900 }}>
      <div className="az-seccion-titulo"><h1 className="h2 az-titulo text-danger">Sobre Azucarloco</h1></div>

      <section className="az-panel mb-4">
        <h2 className="h4">Nuestra historia</h2>
        <p>
          Azucarloco nació de una idea simple: que los dulces de la infancia chilena no se pierdan. Alfajores con manjar,
          cuchuflís crocantes, calzones rotos con azúcar flor y turrón de Doñihue forman parte de nuestras onces y celebraciones,
          y queríamos que cualquier persona pudiera pedirlos desde su casa.
        </p>
        <p className="mb-0">
          Trabajamos con recetas tradicionales, ingredientes simples y pequeños lotes, para que cada dulce tenga el sabor que recuerdas.
        </p>
      </section>

      <div className="row g-4 mb-4">
        <div className="col-md-6">
          <section className="az-panel h-100">
            <h2 className="h4">Misión</h2>
            <p className="mb-0">Acercar la dulcería tradicional chilena a todos los hogares del país, con productos frescos, buen precio y un servicio cercano.</p>
          </section>
        </div>
        <div className="col-md-6">
          <section className="az-panel h-100">
            <h2 className="h4">Visión</h2>
            <p className="mb-0">Ser la tienda online de referencia de dulces chilenos, apoyando a pequeños productores y manteniendo vivas nuestras recetas.</p>
          </section>
        </div>
      </div>

      <section className="az-panel">
        <h2 className="h4">Equipo desarrollador</h2>
        <p>
          Esta tienda es un proyecto académico de la asignatura DSY1104 Desarrollo Fullstack II (Duoc UC), construido con
          React, Bootstrap, Spring Boot y MySQL por:
        </p>
        <ul className="mb-0">
          <li>Carlos Andres Rivas Ramirez</li>
          <li>Osvaldo Javier Soto Ogalde</li>
        </ul>
      </section>
    </div>
  );
}
