window.addEventListener("load", () => {
    const selectEstados = document.getElementById("select-estados");
    const cidadesContainer = document.getElementById("cidades-container");
    const btnVerMais = document.getElementById("btn-ver-mais");
    const detalhesContainer = document.getElementById("detalhes-cidade");
    let dadosCidades = [];
    let selectCidades = null;

    fetch("https://servicodados.ibge.gov.br/api/v1/localidades/estados")
        .then(response => response.json())
        .then(estados => {

            selectEstados.innerHTML = "<option value=''>Selecione o estado desejado</option>";

            estados.forEach(estados => {
                const option = document.createElement("option");
                option.value = estados.sigla;
                option.textContent = estados.nome;
                selectEstados.appendChild(option);
            });
        })
        .catch(error => {
            console.error("Erro ao buscar estados: ", error);
            selectEstados.innerHTML = "<option>Erro ao carregar os estados</option>";
        });

    selectEstados.addEventListener("change", () => {
        cidadesContainer.innerHTML = "";
        detalhesContainer.innerHTML = "";
        btnVerMais.style.display = "none";
        
        if(selectEstados.value !== "") {
            
            // Cria o h2 "Escolha a cidade desejada"
            const h2 = document.createElement("h2");
            h2.textContent = "Escolha a cidade desejada";
            cidadesContainer.appendChild(h2);

            // Cria o select de cidades
            selectCidades = document.createElement("select");
            selectCidades.id = "select-cidade";
            selectCidades.title = "Selecione uma cidade";
            const optionPadrao = document.createElement("option");
            optionPadrao.value = "";
            optionPadrao.textContent = "Selecione uma cidade";
            selectCidades.appendChild(optionPadrao);
            cidadesContainer.appendChild(selectCidades);

            // Mostra o botão
            btnVerMais.style.display = "inline-block";
            
            fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${selectEstados.value}/municipios`)
                .then(response => response.json())
                .then(cidades => {
                    dadosCidades = cidades;

                    cidades.forEach(cidade => {
                        const option = document.createElement("option");
                        option.value = cidade.id;
                        option.textContent = cidade.nome;
                        selectCidades.appendChild(option);
                    });
                })
                .catch(error => {
                    console.error("Erro ao buscar cidades: ", error);
                    selectCidades.innerHTML = "<option>Erro ao carregar as cidades</option>";
                });
        }
    });

    btnVerMais.addEventListener("click", () => {
        if (!selectCidades) return;
        
        const cidadeSelecionada = selectCidades.value;

        const cidade = dadosCidades.find(c => c.id == cidadeSelecionada);

        if (cidade) {
            const microregiao = cidade.microrregiao ? cidade.microrregiao.nome : "Não disponível";
            const mesorregiao = cidade.microrregiao?.mesorregiao ? cidade.microrregiao.mesorregiao.nome : "Não disponível";
            const regiao = cidade.microrregiao?.mesorregiao?.regiao ? cidade.microrregiao.mesorregiao.regiao.nome : "Não disponível";

            detalhesContainer.innerHTML = `
                <div style="border: 1px solid #ddd; padding: 15px; border-radius: 4px;">
                    <h3>${cidade.nome}</h3>
                    <p><strong>Microrregião:</strong> ${microregiao}</p>
                    <p><strong>Mesorregião:</strong> ${mesorregiao}</p>
                </div>`;
        }
    });
});