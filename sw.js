// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9ea6e51c9620.js');self.addEventListener('install',()=>self.skipWaiting());