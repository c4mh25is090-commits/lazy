"use strict";

// ==========================================
// 1. CREATE BINARY DECISION TREE
// ==========================================

const decisionTree = {
    id: "age",
    label: "Age >= 21?",

    left: {
        id: "ageReject",
        label: "REJECTED: Age below 21",
        leaf: true
    },

    right: {
        id: "income",
        label: "Income >= Rs.25000?",

        left: {
            id: "incomeReject",
            label: "REJECTED: Low Income",
            leaf: true
        },

        right: {
            id: "emi",
            label: "EMI <= 40% of Income?",

            left: {
                id: "emiReject",
                label: "REJECTED: High EMI",
                leaf: true
            },

            right: {
                id: "credit",
                label: "Credit Score >= 650?",

                left: {
                    id: "review",
                    label: "MANUAL REVIEW",
                    leaf: true
                },

                right: {
                    id: "approved",
                    label: "LOAN APPROVED",
                    leaf: true
                }
            }
        }
    }
};


// Stores the applicant's selected path

let activePath = new Set();


// ==========================================
// 2. DISPLAY BINARY TREE
// ==========================================

function createTree(node) {

    const container = document.createElement("div");
    container.className = "tree-node";

    const box = document.createElement("div");
    box.className = "node-box";

    if (node.leaf) {
        box.classList.add("leaf");
    }

    if (activePath.has(node.id)) {
        box.classList.add("active");
    } else if (activePath.size > 0) {
        box.classList.add("inactive");
    }

    box.textContent = node.label;
    container.appendChild(box);

    if (node.left || node.right) {

        const children = document.createElement("div");
        children.className = "children";

        const branches = [
            { node: node.left, label: "NO" },
            { node: node.right, label: "YES" }
        ];

        branches.forEach(branch => {

            if (branch.node) {

                const child = document.createElement("div");
                child.className = "child";

                const edge = document.createElement("span");
                edge.className = "edge-label";
                edge.textContent = branch.label;

                child.appendChild(edge);
                child.appendChild(createTree(branch.node));

                children.appendChild(child);
            }
        });

        container.appendChild(children);
    }

    return container;
}


// Show tree on page

function displayTree() {

    const tree = document.getElementById("tree");

    tree.replaceChildren(createTree(decisionTree));
}


// ==========================================
// 3. CHECK LOAN ELIGIBILITY
// ==========================================

document.getElementById("loanForm")
.addEventListener("submit", function(event) {

    event.preventDefault();

    // Read applicant details

    const name = document.getElementById("name").value.trim();

    const ageText = document.getElementById("age").value;
    const incomeText = document.getElementById("income").value;
    const emiText = document.getElementById("emi").value;
    const creditText = document.getElementById("credit").value;

    // Check empty fields

    if (
        name === "" ||
        ageText === "" ||
        incomeText === "" ||
        emiText === "" ||
        creditText === ""
    ) {
        alert("Please fill all applicant details.");
        return;
    }

    const age = Number(ageText);
    const income = Number(incomeText);
    const emi = Number(emiText);
    const credit = Number(creditText);

    // Validate values

    if (
        !Number.isFinite(age) ||
        !Number.isFinite(income) ||
        !Number.isFinite(emi) ||
        !Number.isFinite(credit) ||
        !Number.isInteger(age) ||
        !Number.isInteger(credit) ||
        age < 18 ||
        age > 100 ||
        income <= 0 ||
        emi < 0 ||
        credit < 300 ||
        credit > 900
    ) {
        alert("Please enter valid applicant details.");
        return;
    }

    // Start binary tree decision

    activePath = new Set();

    let current = decisionTree;

    activePath.add(current.id);

    let reasons = [];

    // AGE CONDITION

    if (age >= 21) {

        reasons.push("Age is eligible.");

        current = current.right;

    } else {

        reasons.push("Age is below 21.");

        current = current.left;
    }

    activePath.add(current.id);


    // INCOME CONDITION

    if (!current.leaf) {

        if (income >= 25000) {

            reasons.push("Monthly income is sufficient.");

            current = current.right;

        } else {

            reasons.push("Monthly income is below Rs.25000.");

            current = current.left;
        }

        activePath.add(current.id);
    }


    // EMI CONDITION

    if (!current.leaf) {

        if (emi <= income * 0.40) {

            reasons.push("Existing EMI is within 40% of income.");

            current = current.right;

        } else {

            reasons.push("Existing EMI exceeds 40% of income.");

            current = current.left;
        }

        activePath.add(current.id);
    }


    // CREDIT SCORE CONDITION

    if (!current.leaf) {

        if (credit >= 650) {

            reasons.push("Credit score is eligible.");

            current = current.right;

        } else {

            reasons.push("Credit score is below 650.");

            current = current.left;
        }

        activePath.add(current.id);
    }


    // FINAL RESULT

    let decision;

    if (current.id === "approved") {

        decision = "APPROVED";

    } else if (current.id === "review") {

        decision = "MANUAL REVIEW";

    } else {

        decision = "REJECTED";
    }

    displayResult(name, decision, reasons, income);

    displayTree();

});


// ==========================================
// 4. DISPLAY RESULT
// ==========================================

function displayResult(name, decision, reasons, income) {

    const result = document.getElementById("result");

    const path = document.getElementById("decisionPath");

    result.className = "result";

    const applicant = document.createElement("h3");
    applicant.textContent = "Applicant: " + name;

    const status = document.createElement("h2");
    status.textContent = decision;

    const message = document.createElement("p");

    if (decision === "APPROVED") {

        result.classList.add("approved");

        message.textContent =
            "Congratulations! All demonstration eligibility conditions are satisfied.";

        const amount = document.createElement("h3");

        amount.textContent =
            "Illustrative Maximum Loan Amount: Rs. " +
            (income * 10).toLocaleString("en-IN");

        result.replaceChildren(applicant, status, message, amount);

    } else if (decision === "REJECTED") {

        result.classList.add("rejected");

        message.textContent =
            "Your application did not meet the required eligibility conditions.";

        result.replaceChildren(applicant, status, message);

    } else {

        result.classList.add("review");

        message.textContent =
            "Your application requires additional verification.";

        result.replaceChildren(applicant, status, message);
    }


    // Show decision explanation

    const heading = document.createElement("h3");
    heading.textContent = "Decision Explanation";

    const list = document.createElement("ol");

    reasons.forEach(reason => {

        const item = document.createElement("li");
        item.textContent = reason;

        list.appendChild(item);
    });

    const finalItem = document.createElement("li");
    finalItem.textContent = "Final Result: " + decision;

    list.appendChild(finalItem);

    path.replaceChildren(heading, list);
}


// ==========================================
// 5. PREORDER TRAVERSAL
// ROOT -> LEFT -> RIGHT
// ==========================================

function preorder(node, result) {

    if (node === null || node === undefined) {
        return;
    }

    result.push(node.label);

    preorder(node.left, result);

    preorder(node.right, result);
}


// ==========================================
// 6. INORDER TRAVERSAL
// LEFT -> ROOT -> RIGHT
// ==========================================

function inorder(node, result) {

    if (node === null || node === undefined) {
        return;
    }

    inorder(node.left, result);

    result.push(node.label);

    inorder(node.right, result);
}


// ==========================================
// 7. POSTORDER TRAVERSAL
// LEFT -> RIGHT -> ROOT
// ==========================================

function postorder(node, result) {

    if (node === null || node === undefined) {
        return;
    }

    postorder(node.left, result);

    postorder(node.right, result);

    result.push(node.label);
}


// ==========================================
// 8. SHOW TRAVERSAL OUTPUT
// ==========================================

function showTraversal(type) {

    let result = [];

    if (type === "preorder") {

        preorder(decisionTree, result);

    } else if (type === "inorder") {

        inorder(decisionTree, result);

    } else if (type === "postorder") {

        postorder(decisionTree, result);
    }

    document.getElementById("traversalTitle").textContent =
        type.toUpperCase() + " Traversal";

    document.getElementById("traversalResult").textContent =
        result.join(" → ");
}


// Traversal button events

document.getElementById("preorderBtn")
.addEventListener("click", function() {
    showTraversal("preorder");
});

document.getElementById("inorderBtn")
.addEventListener("click", function() {
    showTraversal("inorder");
});

document.getElementById("postorderBtn")
.addEventListener("click", function() {
    showTraversal("postorder");
});


// ==========================================
// 9. RESET APPLICATION
// ==========================================

document.getElementById("resetBtn")
.addEventListener("click", function() {

    document.getElementById("loanForm").reset();

    activePath.clear();

    document.getElementById("result").className = "result";

    document.getElementById("result").innerHTML = `
        <h3>Waiting for Applicant Details</h3>
        <p>Enter details to check loan eligibility.</p>
    `;

    document.getElementById("decisionPath").textContent =
        "Decision path will appear here.";

    document.getElementById("traversalTitle").textContent =
        "Traversal Output";

    document.getElementById("traversalResult").textContent =
        "Click any traversal button.";

    displayTree();
});


// ==========================================
// 10. INITIALIZE WEBSITE
// ==========================================

displayTree();