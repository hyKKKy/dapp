const contract_address = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

let web3;
let contract;
let current_account;

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("connectionButton").addEventListener("click", connectWallet);
    document.getElementById("makePostBtn").addEventListener('click', makePost);
    document.getElementById("clearPostBtn").addEventListener('click', clearPost);

    if (window.ethereum) {
        web3 = new Web3(window.ethereum);
        contract = new web3.eth.Contract(abi, contract_address);

        contract.events.PostCreated({ fromBlock: "latest" })
            .on("data", () => drawPosts());

        contract.events.PostDeleted({ fromBlock: "latest" })
            .on("data", () => drawPosts());

        contract.events.PostLiked({ fromBlock: "latest" })
            .on("data", () => drawPosts());

        window.ethereum.on("accountsChanged", (accounts) => {
            if (accounts.length > 0) {
                current_account = accounts[0];
                enterToDapp();
            }
        });
    } else {
        alert("Install MetaMask");
    }
});

async function connectWallet() {
    if (!window.ethereum) return alert("Install MetaMask");
    try {
        const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
        current_account = accounts[0];
        enterToDapp();
    } catch (err) {
        console.error(err);
    }
}

function enterToDapp() {
    document.getElementById("accountLabel").hidden = false;
    document.getElementById("accountLabel").style.color = "darkgreen";
    document.getElementById("accountLabel").textContent = `Connected: ${current_account}`;
    document.getElementById("dapp").hidden = false;

    drawPosts();
}

async function makePost() {
    const message = document.getElementById("postInput").value.trim();
    if (!message) return alert("Message empty");

    try {
        await contract.methods.create_post(message).send({ from: current_account });
        document.getElementById("postInput").value = "";
    } catch (err) {
        console.error(err);
        alert(err.message);
    }
}

async function clearPost() {
    try {
        await contract.methods.clear_posts().send({ from: current_account });
    } catch (err) {
        console.error(err);
        alert(err.message);
    }
}

async function drawPosts() {
    try {
        const [messages, authors, timestamps, likes] = await contract.methods.get_posts().call();
        const container = document.getElementById("posts");
        container.innerHTML = "";

        if (messages.length === 0) {
            container.textContent = "No posts yet";
            return;
        }

        for (let i = 0; i < messages.length; i++) {
            const div = document.createElement("div");

            const authorP = document.createElement("p");
            authorP.textContent = `Author: ${authors[i]}`;
            div.appendChild(authorP);

            const messageP = document.createElement("p");
            messageP.textContent = messages[i];
            div.appendChild(messageP);

            const dateP = document.createElement("p");
            dateP.textContent = `Date: ${new Date(timestamps[i]*1000).toLocaleString()}`;
            div.appendChild(dateP);

            const likeBtn = document.createElement("button");
            likeBtn.textContent = `Like (${likes[i]})`;
            likeBtn.onclick = async () => {
                await contract.methods.like_post(i).send({ from: current_account });
                drawPosts();
            };
            div.appendChild(likeBtn);

            // Кнопка Delete только для автора
            if (authors[i].toLowerCase() === current_account.toLowerCase()) {
                const delBtn = document.createElement("button");
                delBtn.textContent = "Delete";
                delBtn.style.marginLeft = "10px";
                delBtn.onclick = async () => {
                    await contract.methods.delete_post(i).send({ from: current_account });
                    drawPosts();
                };
                div.appendChild(delBtn);
            }

            container.appendChild(div);
        }

    } catch (err) {
        console.error(err);
    }
}