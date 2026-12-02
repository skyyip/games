// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-0112cbe91e87.js');self.addEventListener('install',()=>self.skipWaiting());