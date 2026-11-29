// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-960d5cb2109a.js');self.addEventListener('install',()=>self.skipWaiting());