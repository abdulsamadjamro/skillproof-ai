import { CareerOrganization } from '../models/Career.js';
import { approvedOrg,texts,txt } from '../services/careerService.js';
import { Application } from '../models/Application.js';
import { Opportunity } from '../models/Opportunity.js';
import { parsePagination } from '../utils/pagination.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export async function listOpportunities(req, res, next) {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const { search, domain, type, status, sort = 'newest', mine } = req.query;

    const filter = {};

    // Public visitors and students only see open opportunities unless viewing own company postings
    if (mine === 'true' && req.user?.role === 'company') {
      filter.companyId = req.user._id;
      if (status) filter.status = status;
    } else if (req.user?.role === 'admin' && status) {
      filter.status = status;
    } else {
      filter.status = 'open';
      filter.companyId={$in:(await CareerOrganization.find({role:'company',status:'approved'}).select('owner')).map(o=>o.owner)};
    }

    if (domain && domain !== 'All') filter.domain = domain;
    if (type && type !== 'All') filter.type = type;

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { title: regex },
        { companyName: regex },
        { description: regex },
        { requiredSkills: regex },
      ];
    }

    const sortSpec = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };

    const [items, total] = await Promise.all([
      Opportunity.find(filter).sort(sortSpec).skip(skip).limit(limit),
      Opportunity.countDocuments(filter),
    ]);

    return sendSuccess(res, 200, items, 'Opportunities fetched.', {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getOpportunityById(req, res, next) {
  try {
    const opp = await Opportunity.findById(req.params.id);
    if (!opp) {
      return sendError(res, 404, 'Opportunity not found.');
    }
    const isOwner = req.user && opp.companyId.equals(req.user._id);
    const isAdmin = req.user?.role === 'admin';
    if ((!await CareerOrganization.exists({owner:opp.companyId,role:'company',status:'approved'}) || opp.status !== 'open') && !isOwner && !isAdmin) {
      return sendError(res, 404, 'Opportunity is not publicly available.');
    }
    return sendSuccess(res, 200, opp);
  } catch (err) {
    return next(err);
  }
}

export async function createOpportunity(req, res, next) {
  try {
    if(req.user.role!=='company')return sendError(res,403,'Only approved employers can publish their own listings.');
    const org=await approvedOrg(req.user);
    const {
      title,
      companyName,
      companyType,
      description,
      deliverables,
      requiredSkills,
      domain,
      type,
      location,
      duration,
      stipend,
      level,
      deadline,
      verifiedOnly,
      status,
    } = req.body;

    for(const field of ['domain','location','duration','stipend','level','deadline','companyType'])if(req.body[field]!==undefined)txt(req.body[field],field,0,150);
    if(req.body.deliverables!==undefined)texts(req.body.deliverables,'Deliverables',20);
    if(req.body.verifiedOnly!==undefined&&typeof req.body.verifiedOnly!=='boolean')return sendError(res,400,'verifiedOnly must be a boolean.');
    const opp = await Opportunity.create({
      title,
      companyName: org.name,
      companyId: req.user._id,
      companyType: companyType || req.user.profile?.sector || 'Industry Partner',
      description,
      deliverables: Array.isArray(deliverables) ? deliverables : [],
      requiredSkills: texts(requiredSkills,'Required skills',20),
      domain,
      type,
      location,
      duration,
      stipend,
      level,
      deadline,
      verifiedOnly: verifiedOnly !== undefined ? Boolean(verifiedOnly) : true,
      status: status || 'open',
    });

    return sendSuccess(res, 201, opp, 'Opportunity created successfully.');
  } catch (err) {
    return next(err);
  }
}

export async function updateOpportunity(req, res, next) {
  try {
    const opp = await Opportunity.findById(req.params.id);
    if (!opp) return sendError(res, 404, 'Opportunity not found.');

    const isOwner = opp.companyId.equals(req.user._id);
    if (!isOwner && req.user.role !== 'admin') {
      return sendError(res, 403, 'Companies may only modify their own opportunities.');
    }

    if(req.user.role==='company')await approvedOrg(req.user);
    if(req.body.requiredSkills!==undefined)req.body.requiredSkills=texts(req.body.requiredSkills,'Required skills',20);
    for(const field of ['domain','location','duration','stipend','level','deadline'])if(req.body[field]!==undefined)req.body[field]=txt(req.body[field],field,0,150);
    if(req.body.deliverables!==undefined)req.body.deliverables=texts(req.body.deliverables,'Deliverables',20);
    if(req.body.verifiedOnly!==undefined&&typeof req.body.verifiedOnly!=='boolean')return sendError(res,400,'verifiedOnly must be a boolean.');
    const editable = [
      'title',
      'description',
      'deliverables',
      'requiredSkills',
      'domain',
      'type',
      'location',
      'duration',
      'stipend',
      'level',
      'deadline',
      'verifiedOnly',
      'status',
    ];
    for (const key of editable) {
      if (req.body[key] !== undefined) opp[key] = req.body[key];
    }

    await opp.save();
    return sendSuccess(res, 200, opp, 'Opportunity updated.');
  } catch (err) {
    return next(err);
  }
}

export async function deleteOpportunity(req, res, next) {
  try {
    const opp = await Opportunity.findById(req.params.id);
    if (!opp) return sendError(res, 404, 'Opportunity not found.');

    const isOwner = opp.companyId.equals(req.user._id);
    if (!isOwner && req.user.role !== 'admin') {
      return sendError(res, 403, 'Companies may only delete their own opportunities.');
    }

    if(req.user.role==='company')await approvedOrg(req.user);
    if(await Application.exists({opportunityId:opp._id})){opp.status='closed';await opp.save();return sendSuccess(res,200,{closedId:opp._id},'Listing closed to preserve application history.');}
    await opp.deleteOne();
    return sendSuccess(res, 200, { deletedId: opp._id }, 'Opportunity deleted.');
  } catch (err) {
    return next(err);
  }
}
