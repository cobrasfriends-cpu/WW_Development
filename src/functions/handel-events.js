const fs = require('fs');
const path = require('path');

module.exports = (client) => {
    client.handleEvents = async () => {
        // Get all items in the events directory
        const eventItems = fs.readdirSync('./src/events');
        
        for (const item of eventItems) {
            const itemPath = path.join('./src/events', item);
            const stats = fs.statSync(itemPath);
            
            // If it's a directory, process files inside it
            if (stats.isDirectory()) {
                const eventFiles = fs
                    .readdirSync(itemPath)
                    .filter(file => file.endsWith('.js'));
                
                for (const file of eventFiles) {
                    const event = require(`../events/${item}/${file}`);
                    
                    if (event.once) {
                        client.once(event.name, (...args) => event.execute(...args, client));
                    } else {
                        client.on(event.name, (...args) => event.execute(...args, client));
                    }
                    
                }
            } 
            // If it's a file, process it directly
            else if (itemPath.endsWith('.js')) {
                const event = require(`../events/${item}`);
                
                if (event.once) {
                    client.once(event.name, (...args) => event.execute(...args, client));
                } else {
                    client.on(event.name, (...args) => event.execute(...args, client));
                }
                
            }
        }
    };
}