// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-233b803d968e.js');self.addEventListener('install',()=>self.skipWaiting());