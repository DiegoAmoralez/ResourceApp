import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Employee from '@/models/Employee';
import Project from '@/models/Project';
import LegalEntity from '@/models/LegalEntity';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    
    if (!query || query.trim().length < 2) {
      return NextResponse.json({ results: [] });
    }
    
    const searchRegex = new RegExp(query, 'i');
    const results = [];
    
    // Search employees
    const employees = await Employee.find({
      $or: [
        { name: searchRegex },
        { surname: searchRegex },
        { email: searchRegex },
        { phone: searchRegex },
        { role: searchRegex },
        { department: searchRegex },
        { office: searchRegex },
      ]
    }).limit(10).lean();
    
    employees.forEach(employee => {
      results.push({
        id: employee._id.toString(),
        type: 'employee',
        title: `${employee.name} ${employee.surname}`,
        subtitle: `${employee.role || 'Employee'} • ${employee.email}`,
        description: `${employee.office} • ${employee.department || 'No department'}`,
        url: '/employees',
        entityId: employee._id.toString()
      });
    });
    
    // Search projects
    const projects = await Project.find({
      $or: [
        { name: searchRegex },
        { description: searchRegex },
        { status: searchRegex },
      ]
    }).limit(10).lean();
    
    projects.forEach(project => {
      results.push({
        id: project._id.toString(),
        type: 'project',
        title: project.name,
        subtitle: `Project • ${project.status || 'No status'}`,
        description: project.description || 'No description',
        url: '/projects',
        entityId: project._id.toString()
      });
    });
    
    // Search legal entities
    const legalEntities = await LegalEntity.find({
      $or: [
        { name: searchRegex },
        { address: searchRegex },
        { taxId: searchRegex },
      ]
    }).limit(10).lean();
    
    legalEntities.forEach(entity => {
      results.push({
        id: entity._id.toString(),
        type: 'legalEntity',
        title: entity.name,
        subtitle: `Legal Entity • ${entity.taxId}`,
        description: entity.address || 'No address',
        url: '/legal-entities',
        entityId: entity._id.toString()
      });
    });
    
    // Sort results by relevance (exact matches first, then partial)
    results.sort((a, b) => {
      const aExact = a.title.toLowerCase().includes(query.toLowerCase());
      const bExact = b.title.toLowerCase().includes(query.toLowerCase());
      
      if (aExact && !bExact) return -1;
      if (!aExact && bExact) return 1;
      
      return a.title.localeCompare(b.title);
    });
    
    return NextResponse.json({ 
      results: results.slice(0, 10), // Limit to 10 results
      query 
    });
    
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json(
      { error: 'Failed to search' },
      { status: 500 }
    );
  }
}
