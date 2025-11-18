const fs = require("fs");
const express = require("express");
const users = require("./MOCK_DATA.json");

const app = express();
const port = 8000;
app.use(express.urlencoded({ extended: false }));


app.get("/api/users", (req, res) => {
    return res.json(users);
})

//dynamic path parameter
//  api/users/:id  --> colon denotes that id is dynamic


app.post('/api/users', (req, res) => {
    const body = req.body;
    users.push({ ...body, id: users.length + 1 });
    fs.writeFile('./MOCK_DATA.json', JSON.stringify(users), (err, data) => {
        return res.json({ status: "success", id: users.length });
    })
})

app.route('/api/users/:id')
    .get((req, res) => {
        const id = Number(req.params.id);
        const user = users.find((user) => user.id === id);
        return res.json(user);
    })
    .patch((req, res) => {
        const id = Number(req.params.id);
        const body = req.body;

        fs.readFile('./MOCK_DATA.json', 'utf8', (err, data) => {
            if (err) return res.status(500).json({ message: "Failed to read file" });

            let users = JSON.parse(data);

            const idx = users.findIndex(u => u.id === id);
            if (idx === -1) {
                return res.status(404).json({ message: "User not found" });
            }

            users[idx] = { ...body, id };

            fs.writeFile('./MOCK_DATA.json', JSON.stringify(users, null, 2), (err) => {
                if (err) return res.status(500).json({ message: "Failed to write file" });

                return res.json({ status: "success", updatedUser: users[idx] });
            });
        });
    })
    .delete(async (req, res) => {
        const id = Number(req.params.id);

        const data = await fs.promises.readFile('./MOCK_DATA.json', 'utf8');
        let users = JSON.parse(data);

        const idx = users.findIndex(u => u.id === id);
        if (idx === -1) return res.json({ status: "not_found" });

        users.splice(idx, 1);

        await fs.promises.writeFile('./MOCK_DATA.json', JSON.stringify(users, null, 2));

        res.json({ status: "deleted", id });
    });


app.get("/users", (req, res) => {
    const html =
        `<ul>
    ${users.map((user) => `<li>${user.first_name}</li>`).join('')}
   </ul>`;
    res.send(html);
})

app.listen(port, () => console.log('Server Started'));