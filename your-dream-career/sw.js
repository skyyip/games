// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-b5d7fa45cefa.js');self.addEventListener('install',()=>self.skipWaiting());