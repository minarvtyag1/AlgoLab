# Network Planner

This browser app is a simplified version of my Semester 3 Discrete Mathematics project. It models a cable network as a weighted graph. Each hub is a vertex, and each edge gives the cost of installing a cable between two hubs. The goal is to connect every hub at the lowest total cost.

## Try the regional network

Open `index.html` in a browser. The regional example starts with eight hubs and fourteen possible connections. Click **Next** to see which cable Prim’s algorithm chooses at each step, or **Show result** to see the finished tree.

Seven cables connect all eight hubs for a simulated cost of ₹35,000. Change the starting hub and run the example again. The order of the steps can change, but the minimum cost stays the same. The page also calculates the total independently with Kruskal’s algorithm.

## Try your own network

Choose **Clear network**, add a few hubs, and use the connection form to enter the cost of each cable in thousands of rupees. Dragging a hub changes its position on screen. To change its connection cost, use **Edit** in the connections table.

Try leaving one hub isolated. Prim’s algorithm can still explore the starting hub’s component, but there is no spanning tree for the whole network. Add a cable to join the two components and run it again.

## Implementation

- `network.js` builds the adjacency matrix and computes the tree. Prim’s algorithm tracks the cheapest known connection from the tree to each remaining hub. Scanning the matrix takes O(V²) time for V hubs.
- `app.js` handles editing, draws the network in SVG, and plays back the saved steps. The trace can also be exported as a CSV.
- `index.html` and `styles.css` define the controls, diagram, and tables.

The costs are simulated. A minimum spanning tree gives the cheapest connected layout under this model, but removing any chosen cable breaks connectivity. A network that needs a backup route would require additional cables.

## Check the results

With Node.js installed, run `node tests.cjs`. The tests check each preset from every starting hub, compare small graphs against exhaustive spanning-tree search, and cover disconnected networks, equal costs, and hub deletion leaving gaps in the IDs.
