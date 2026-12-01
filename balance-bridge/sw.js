// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2a9d16a60c52.js');self.addEventListener('install',()=>self.skipWaiting());