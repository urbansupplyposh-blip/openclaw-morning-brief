#!/usr/bin/env node
/**
 * Smart Morning Brief Generator for OpenClaw
 * 
 * Generates a personalized morning brief with:
 * - Current weather
 * - Today's priorities from memory
 * - Calendar overview
 * - Active projects status
 * 
 * Usage: node morning-brief.js
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Configuration
const MEMORY_DIR = process.env.MEMORY_DIR || './memory';
const OUTPUT_FORMAT = process.env.OUTPUT_FORMAT || 'markdown'; // markdown, json, text

class MorningBrief {
  constructor() {
    this.brief = {
      timestamp: new Date().toISOString(),
      date: new Date().toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      }),
      sections: {}
    };
  }

  async generate() {
    console.log('🌅 Generating your morning brief...\n');
    
    await this.addWeather();
    await this.addPriorities();
    await this.addActiveProjects();
    await this.addSystemStatus();
    
    return this.formatOutput();
  }

  async addWeather() {
    try {
      // Try to get weather from curl (wttr.in is a popular weather service)
      const weather = execSync(
        'curl -s "wttr.in/?format=%l:+%c+%t+%w+%m" 2>/dev/null || echo "Weather unavailable"',
        { encoding: 'utf8', timeout: 5000 }
      ).trim();
      
      this.brief.sections.weather = {
        title: '🌤️  Weather',
        content: weather
      };
    } catch (e) {
      this.brief.sections.weather = {
        title: '🌤️  Weather',
        content: 'Unable to fetch weather. Check your connection.'
      };
    }
  }

  async addPriorities() {
    const priorities = [];
    
    // Try to read from memory files
    try {
      const today = new Date().toISOString().split('T')[0];
      const memoryFile = path.join(MEMORY_DIR, `${today}.md`);
      
      if (fs.existsSync(memoryFile)) {
        const content = fs.readFileSync(memoryFile, 'utf8');
        // Extract TODOs or priority items
        const todos = content.match(/- \[ \] .+/g) || [];
        priorities.push(...todos.slice(0, 5));
      }
    } catch (e) {
      // Silent fail
    }
    
    // Default priorities if none found
    if (priorities.length === 0) {
      priorities.push(
        '- [ ] Review morning brief',
        '- [ ] Check agent activity dashboard',
        '- [ ] Prioritize today\'s tasks'
      );
    }
    
    this.brief.sections.priorities = {
      title: '🎯 Today\'s Priorities',
      content: priorities.join('\n')
    };
  }

  async addActiveProjects() {
    const projects = [];
    
    // Try to read from main memory file
    try {
      const memoryPath = path.join(process.env.HOME || '.', 'multi-agent-team/agents/waul/MEMORY.md');
      if (fs.existsSync(memoryPath)) {
        const content = fs.readFileSync(memoryPath, 'utf8');
        
        // Extract active projects section
        const projectsMatch = content.match(/## Active Projects[\s\S]*?(?=##|$)/);
        if (projectsMatch) {
          const lines = projectsMatch[0].split('\n').filter(l => l.trim().startsWith('-') || l.trim().startsWith('*'));
          projects.push(...lines.slice(0, 3));
        }
      }
    } catch (e) {
      // Silent fail
    }
    
    // Default if none found
    if (projects.length === 0) {
      projects.push('- Belt OS Dashboard (monitoring active)');
    }
    
    this.brief.sections.projects = {
      title: '📁 Active Projects',
      content: projects.join('\n') || 'No active projects tracked'
    };
  }

  async addSystemStatus() {
    const statuses = [];
    
    try {
      // Check if OpenClaw gateway is running
      execSync('pgrep -f "openclaw-gateway" 2>/dev/null');
      statuses.push('✅ OpenClaw Gateway: Running');
    } catch (e) {
      statuses.push('⚠️  OpenClaw Gateway: Not detected');
    }
    
    // Add agent status placeholders
    statuses.push(
      '🦊 Waul: Coordinator active',
      '📊 Bobby: Analyst on standby',
      '📝 Maria: Bookkeeper ready',
      '⚙️  Tim: Tech Lead available'
    );
    
    this.brief.sections.status = {
      title: '🤖 Agent Status',
      content: statuses.join('\n')
    };
  }

  formatOutput() {
    if (OUTPUT_FORMAT === 'json') {
      return JSON.stringify(this.brief, null, 2);
    }
    
    if (OUTPUT_FORMAT === 'text') {
      let text = `MORNING BRIEF - ${this.brief.date}\n`;
      text += '=' .repeat(50) + '\n\n';
      
      Object.values(this.brief.sections).forEach(section => {
        text += `${section.title}\n`;
        text += '-'.repeat(30) + '\n';
        text += `${section.content}\n\n`;
      });
      
      return text;
    }
    
    // Default: Markdown
    let md = `# 🌅 Morning Brief\n\n**${this.brief.date}**\n\n`;
    md += `*Generated at ${new Date().toLocaleTimeString()}*\n\n`;
    md += `---\n\n`;
    
    Object.values(this.brief.sections).forEach(section => {
      md += `## ${section.title}\n\n`;
      md += `${section.content}\n\n`;
    });
    
    md += `---\n\n`;
    md += `*This brief was automatically generated by OpenClaw*\n`;
    
    return md;
  }
}

// Run if called directly
if (require.main === module) {
  const brief = new MorningBrief();
  brief.generate()
    .then(output => {
      console.log(output);
      
      // Optionally save to file
      const outputPath = process.env.OUTPUT_PATH || './brief.md';
      fs.writeFileSync(outputPath, output);
      console.log(`\n💾 Brief saved to: ${outputPath}`);
    })
    .catch(err => {
      console.error('❌ Error generating brief:', err.message);
      process.exit(1);
    });
}

module.exports = { MorningBrief };
